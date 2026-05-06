import axios from 'axios';
import { encryptECB } from '../utils/crypto';

// 使用 Vite 代理，baseURL 设置为空或相对路径
const API_BASE = '';

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
});

// 请求拦截器 (可选，如果需要统一处理)
instance.interceptors.request.use(config => {
  return config;
}, error => {
  return Promise.reject(error);
});

// 响应拦截器
instance.interceptors.response.use(response => {
  return response.data;
}, error => {
  return Promise.reject(error);
});

  /**
   * 构造请求数据 (加密 sKey)
   * @param {Array} paramValues 参数值列表
   * @param {Object} extraData 额外数据
   */
  function makeRequestData(paramValues, extraData = {}) {
    const timestamp = new Date().getTime();
    // 构造 raw string: value1##value2##...##timestamp
    // 确保所有参数都转换为字符串，因为后端加密是基于字符串的
    // null 或 undefined 转换为空字符串 ""
    const rawStr = paramValues.map(v => (v === null || v === undefined) ? '' : String(v)).join('##') + `##${timestamp}`;
    // 加密
    const sKey = encryptECB(rawStr);
    
    return {
      sKey,
      ...extraData
    };
  }

  export default {
    /**
     * 获取活动列表
     * URL: /sign/getActivityList
     * 参数顺序: sPersonCode
     */
    getActivityList(personCode) {
      const data = makeRequestData([personCode]);
      const params = new URLSearchParams();
      params.append('sKey', data.sKey);
      return instance.post('/sign/getActivityList', params);
    },
  
    /**
     * 获取签到详情
     * URL: /sign/getSignInfo
     * 参数顺序: sPersonCode, sActId
     */
    getSignInfo(personCode, actId) {
      const data = makeRequestData([personCode, actId]);
      const params = new URLSearchParams();
      params.append('sKey', data.sKey);
      return instance.post('/sign/getSignInfo', params);
    },
  
    /**
     * 提交位置
     * URL: /sign/submitPosition
     * 参数顺序: sPersonCode, sActId, wifiName, longitude, latitude
     */
    submitPosition(personCode, actId, wifiName, longitude, latitude) {
      // 确保经纬度转换为字符串
      const data = makeRequestData([personCode, actId, wifiName || '', longitude, latitude]);
      const params = new URLSearchParams();
      params.append('sKey', data.sKey);
      return instance.post('/sign/submitPosition', params);
    },
  
    /**
     * 提交人脸
     * URL: /sign/submitSignFace
     * 参数顺序: sPersonCode, sActId
     * 额外参数: sImage (Base64 string)
     */
    submitSignFace(personCode, actId, base64Image) {
      const data = makeRequestData([personCode, actId], { sImage: base64Image });
      const params = new URLSearchParams();
      params.append('sKey', data.sKey);
      params.append('sImage', data.sImage);
      return instance.post('/sign/submitSignFace', params);
    }
  };
