/* Minimaler MQTT-3.1.1-Client über WebSocket (Browser und Node 22).
   Alle Geräte verbinden sich nach außen zu einem öffentlichen Vermittlungsserver –
   funktioniert daher auch in WLANs, in denen sich die Geräte nicht direkt sehen. */
(function (root) {
  const DEFAULT_BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const TE = new TextEncoder(), TD = new TextDecoder();
  const u8 = (a) => Uint8Array.from(a);
  function mstr(s) { const b = TE.encode(s); const o = new Uint8Array(2 + b.length); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; }
  function varlen(n) { const out = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; out.push(d); } while (n > 0); return out; }
  function packet(first, parts) {
    const len = parts.reduce((a, p) => a + p.length, 0), vl = varlen(len);
    const o = new Uint8Array(1 + vl.length + len); o[0] = first; o.set(vl, 1);
    let off = 1 + vl.length; parts.forEach(p => { o.set(p, off); off += p.length; }); return o;
  }

  class MQ {
    constructor(opts) {
      this.urls = (opts && opts.brokers) || DEFAULT_BROKERS;
      this.idx = (opts && opts.index) || 0;
      this.subs = new Set(); this.handlers = []; this.queue = []; this.state = 'idle'; this.pid = 1; this.fails = 0;
      this.onstatus = (opts && opts.onstatus) || (() => { });
      this.clientId = 'oe' + Math.random().toString(36).slice(2, 12);
    }
    get url() { return this.urls[this.idx % this.urls.length]; }
    connect() {
      return new Promise((resolve) => { this._resolveFirst = resolve; this._open(); });
    }
    _open() {
      clearTimeout(this._to); clearInterval(this._ping);
      this.state = 'connecting'; this.onstatus('connecting', this.url);
      let ws;
      try { ws = new WebSocket(this.url, ['mqtt']); } catch (e) { return this._fail(); }
      ws.binaryType = 'arraybuffer'; this.ws = ws; this.buf = new Uint8Array(0);
      this._to = setTimeout(() => { if (this.state !== 'open') { try { ws.close(); } catch (e) { } this._fail(); } }, 7000);
      ws.onopen = () => {
        const flags = 0x02, keep = 90;
        ws.send(packet(0x10, [mstr('MQTT'), u8([4, flags, keep >> 8, keep & 255]), mstr(this.clientId)]));
      };
      ws.onmessage = (ev) => this._data(new Uint8Array(ev.data));
      ws.onerror = () => { };
      ws.onclose = () => { if (this.ws !== ws) return; const was = this.state === 'open'; this.state = 'closed'; clearInterval(this._ping); this.onstatus('closed', this.url); if (was) { this.fails = 0; setTimeout(() => this._open(), 1200); } else this._fail(); };
    }
    _fail() {
      if (this._failing) return; this._failing = true;
      setTimeout(() => { this._failing = false; }, 50);
      this.fails++;
      if (this.fails % 2 === 0) this.idx++; // nach 2 Fehlversuchen nächsten Server probieren
      setTimeout(() => this._open(), Math.min(5000, 600 * this.fails));
    }
    _data(chunk) {
      const b = new Uint8Array(this.buf.length + chunk.length); b.set(this.buf); b.set(chunk, this.buf.length); this.buf = b;
      while (this.buf.length >= 2) {
        let mul = 1, len = 0, i = 1, byte;
        do { if (i >= this.buf.length) return; byte = this.buf[i++]; len += (byte & 127) * mul; mul *= 128; } while (byte & 128);
        if (this.buf.length < i + len) return;
        const type = this.buf[0] >> 4, flags = this.buf[0] & 15, body = this.buf.subarray(i, i + len);
        this.buf = this.buf.slice(i + len);
        this._packet(type, flags, body);
      }
    }
    _packet(type, flags, body) {
      if (type === 2) { // CONNACK
        if (body[1] !== 0) { try { this.ws.close(); } catch (e) { } return; }
        clearTimeout(this._to); this.state = 'open'; this.fails = 0; this.onstatus('open', this.url);
        this.subs.forEach(t => this._sub(t));
        const q = this.queue; this.queue = []; q.forEach(([t, p]) => this.publish(t, p));
        this._ping = setInterval(() => { try { this.ws.send(u8([0xC0, 0])); } catch (e) { } }, 20000);
        if (this._resolveFirst) { this._resolveFirst(this); this._resolveFirst = null; }
      } else if (type === 3) { // PUBLISH
        const tl = (body[0] << 8) | body[1]; const topic = TD.decode(body.subarray(2, 2 + tl));
        let off = 2 + tl; if ((flags >> 1) & 3) off += 2;
        const payload = TD.decode(body.subarray(off));
        this.handlers.forEach(h => { try { h(topic, payload); } catch (e) { console.error(e); } });
      }
    }
    _sub(topic) { const id = (this.pid = (this.pid % 65000) + 1); this.ws.send(packet(0x82, [u8([id >> 8, id & 255]), mstr(topic), u8([0])])); }
    subscribe(topic) { this.subs.add(topic); if (this.state === 'open') this._sub(topic); }
    publish(topic, payload) {
      if (this.state !== 'open') { this.queue.push([topic, payload]); if (this.queue.length > 50) this.queue.shift(); return false; }
      try { this.ws.send(packet(0x30, [mstr(topic), TE.encode(payload)])); return true; } catch (e) { return false; }
    }
    onMessage(fn) { this.handlers.push(fn); }
    ping() { if (this.state === 'open') { try { this.ws.send(u8([0xC0, 0])); } catch (e) { } } }
  }

  function brokersFromUrl() {
    try { const p = new URLSearchParams(location.search); const b = p.get('broker'); if (b) return [b]; } catch (e) { }
    return DEFAULT_BROKERS;
  }

  const api = { MQ, DEFAULT_BROKERS, brokersFromUrl, topicHost: c => `oe2040/v1/${c}/h`, topicClient: (c, id) => `oe2040/v1/${c}/c/${id}` };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NET = api;
})(this);
