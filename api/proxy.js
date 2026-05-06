import axios from 'axios';

function randItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Build a WeChat Work / WeChat mini-program User-Agent.
 * Strategy: blend the real client's device info with random WeChat markers
 * so every request looks like a different device in the mini-program ecosystem.
 */
function buildUserAgent(clientUA = '') {
  const clientPlatform = clientUA || 'Mozilla/5.0';

  // Extract meaningful parts from the real client UA — the OS + engine prefix
  const mozilla = clientPlatform.match(/Mozilla\/[\d.]+/)?.[0] || 'Mozilla/5.0';

  // Device pools
  const iphones = ['iPhone12,1', 'iPhone12,3', 'iPhone12,5', 'iPhone13,2', 'iPhone13,3', 'iPhone13,4', 'iPhone14,2', 'iPhone14,3', 'iPhone14,5', 'iPhone15,2', 'iPhone15,3', 'iPhone16,1', 'iPhone16,2'];
  const iosVersions = ['17_6', '17_7', '18_0', '18_1', '18_2', '18_3', '18_6', '18_7'];
  const wechatVersions = ['8.0.29', '8.0.33', '8.0.35', '8.0.37', '8.0.38', '8.0.40', '8.0.42', '8.0.44'];
  const wxworkVersions = ['4.1.31', '4.1.32', '4.1.36', '4.1.38', '4.1.39', '4.2.0', '4.2.1', '4.2.3'];
  const webkitVersions = ['605.1.15', '606.1.36', '607.1.40'];

  // Pick random values
  const device = randItem(iphones);
  const iosVer = randItem(iosVersions);
  const wechatVer = randItem(wechatVersions);
  const wxworkVer = randItem(wxworkVersions);
  const webkitVer = randItem(webkitVersions);

  // Build full WeChat Work UA mimicking iPhone
  return `${mozilla} (iPhone; CPU iPhone OS ${iosVer} like Mac OS X) AppleWebKit/${webkitVer} (KHTML, like Gecko) Mobile/15E148 MicroMessenger/${wechatVer}(0x18001d21) NetType/WIFI Language/zh_CN wxwork/${wxworkVer}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { path } = req.query;
  const pathStr = Array.isArray(path) ? path.join('/') : path;

  if (!pathStr) {
    return res.status(400).json({ error: 'Missing path parameter' });
  }

  const targetUrl = `https://facerecog.sysu.edu.cn/sign/${pathStr}`;

  const clientUA = req.headers['user-agent'] || '';
  const userAgent = buildUserAgent(clientUA);

  const referer = 'https://servicewechat.com/wx3dbbf989f0d27cb4/17/page-frame.html';

  try {
    let data = req.body;
    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded') && typeof req.body === 'object') {
      const params = new URLSearchParams();
      for (const key in req.body) {
        params.append(key, req.body[key]);
      }
      data = params.toString();
    }

    const response = await axios({
      method: req.method,
      url: targetUrl,
      headers: {
        'User-Agent': userAgent,
        'Content-Type': 'application/x-www-form-urlencoded',
        Referer: referer,
      },
      data: data,
      responseType: 'json',
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Proxy Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ error: 'Proxy Request Failed', details: error.message });
    }
  }
}
