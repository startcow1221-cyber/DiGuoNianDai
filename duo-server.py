"""Two-seat co-op relay. Only serve files from the release manifest."""
import re, argparse, gzip, json, secrets, time, threading, mimetypes
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
files = set((root/'duo-files.txt').read_text().splitlines())
rooms = {}
lock = threading.Lock()

def exchange(p):
    now = time.monotonic()
    with lock:
        for key in list(rooms):
            if now-rooms[key]['last'] > 90:
                del rooms[key]
        token = p['token']
        if not isinstance(token,str) or not 24 <= len(token) <= 64:
            raise ValueError()
        code = p.get('code')
        if not code:
            if len(rooms)>=32:
                return {'error':'房间已满，请稍后重试'}
            code = secrets.token_hex(6)
            rooms[code] = dict(host=token,guest=None,last=now,seen=0,state=None,orders=[],ack=0)
            return dict(code=code)
        r = rooms.get(code)
        if not r:
            return {'error':'房间已关闭或口令有误'}
        if token == r['host']:
            r['last'] = now
            r['state'] = p.get('state')
            r['orders'] = [v for v in r['orders'] if v[0]>p.get('ack',0)]
            return dict(online=r['guest'] is not None and now-r['seen']<7,orders=r['orders'])
        if r['guest'] not in (None,token):
            return {'error':'已有两人参战'}
        r['guest'],r['seen'] = token,now
        for n,order in p.get('orders',[])[:32]:
            if n==r['ack']+1 and len(r['orders'])<64:
                r['orders'].append([n,order])
                r['ack']=n
        return dict(online=now-r['last']<7,state=r['state'],ack=r['ack'])

class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def send_data(self,data,mime,cache='no-store'):
        self.send_response(200)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control',cache)
        self.send_header('Vary','Accept-Encoding')
        if len(data)>1000 and 'gzip' in self.headers.get('Accept-Encoding','') and mime!='application/octet-stream' and not mime.startswith('image/'):
            data=gzip.compress(data,1)
            self.send_header('Content-Encoding','gzip')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        name=urlsplit(self.path).path[1:] or 'index.html'
        if opt.mobile and (name=='index.html' or re.fullmatch(r'static/(game|style|art-[a-z]+|valley|melee)\.[a-f0-9]{16}\.(js|css|bin|mp3)',name)):
            path=root/'mobile'/name
            if not path.is_file():
                return self.send_error(404)
            return self.send_data(path.read_bytes(),mimetypes.guess_type(name)[0] or 'application/octet-stream',
                                  'no-cache' if name=='index.html' else 'public, max-age=31536000, immutable')
        if name not in files:
            return self.send_error(404)
        self.send_data((root/name).read_bytes(),mimetypes.guess_type(name)[0] or 'application/octet-stream')
    def do_POST(self):
        try:
            size=int(self.headers.get('Content-Length','0'))
            if self.path!='/duo' or self.headers.get('Content-Type')!='application/json' or not 0<size<=700000:
                return self.send_error(400)
            p=json.loads(self.rfile.read(size))
            data=json.dumps(exchange(p),separators=(',',':')).encode()
        except (TypeError,ValueError,KeyError,AttributeError,RecursionError):
            return self.send_error(400)
        self.send_data(data,'application/json')
    def log_message(self,*args): pass

if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('--bind',default='127.0.0.1')
    a.add_argument('--port',type=int,default=18767)
    a.add_argument('--mobile',action='store_true')
    opt=a.parse_args()
    ThreadingHTTPServer((opt.bind,opt.port),Handler).serve_forever()
