<template>
  <div class="home-container">
    <!-- Header Section -->
    <header class="app-header fade-in-up">
      <div class="logo-area">
        <div class="geek-icon">🦆</div>
        <div class="titles">
          <h1 class="main-title">鸭大报到</h1>
          <span class="sub-title"><span class="hack-text">Hack</span> 「企业微信-学生报到」</span>
        </div>
      </div>
      
      <div class="header-actions">
        <n-tooltip trigger="hover">
          <template #trigger>
             <n-button text circle @click="isDebugMode = !isDebugMode">
                <template #icon>
                  <n-icon :color="isDebugMode ? '#f0a020' : '#ccc'"><Bug /></n-icon>
                </template>
             </n-button>
          </template>
          调试模式: {{ isDebugMode ? 'On' : 'Off' }}
        </n-tooltip>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content fade-in-up" style="animation-delay: 0.1s">
      
      <!-- Search Box -->
      <div class="search-section">
        <n-card :bordered="false" class="search-card">
            <div class="input-wrapper">
                <n-input 
                    v-model:value="personCode" 
                    placeholder="请输入学号" 
                    size="large" 
                    clearable
                    @keydown.enter="fetchList"
                    class="search-input"
                >
                    <template #prefix>
                        <n-icon :component="Person" class="input-icon" />
                    </template>
                </n-input>
                <n-button type="primary" size="large" @click="fetchList" :loading="loading" class="search-btn">
                    <template #icon>
                        <n-icon><Search /></n-icon>
                    </template>
                    查询
                </n-button>
            </div>
        </n-card>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
         <n-spin size="large">
            <template #description>
                <span style="color: var(--primary-color)">正在获取活动列表...</span>
            </template>
         </n-spin>
      </div>

      <!-- Activity List -->
      <div v-else-if="activityList.length > 0" class="activity-grid">
        <div 
            v-for="(item, index) in activityList" 
            :key="item.id" 
            class="activity-card fade-in-up"
            :style="{ animationDelay: `${0.1 + index * 0.05}s` }"
        >
            <div class="card-header">
                <span class="activity-name">{{ item.name }}</span>
                <n-tag :type="item.signStatus === 1 ? 'success' : (item.signStatus === 0 ? 'warning' : 'default')" round size="small" :bordered="false">
                    {{ item.signStatusText }}
                    <template #icon>
                        <n-icon :component="item.signStatus === 1 ? CheckmarkCircle : (item.signStatus === 0 ? AlertCircle : TimeOutline)" />
                    </template>
                </n-tag>
            </div>
            
            <div class="card-body">
                <div class="info-row">
                    <n-icon :component="TimeOutline" class="info-icon" />
                    <span class="info-text">签到时间：{{ item.startTime }} - {{ item.endTime }}</span>
                </div>
                <div class="info-row">
                    <n-icon :component="TimeOutline" class="info-icon" />
                    <span class="info-text">活动日期：{{ item.dActStartDate }} {{ item.dActStartTime }} - {{ item.dActEndDate }} {{ item.dActEndTime }}</span>
                </div>
                 <div class="info-row" v-if="item.isNeedFace === 1">
                    <n-icon :component="CameraOutline" class="info-icon" />
                    <span class="info-text">需要人脸认证</span>
                </div>
                <div class="info-row" v-else>
                    <n-icon :component="CameraOutline" class="info-icon" style="opacity: 0.4" />
                    <span class="info-text" style="opacity: 0.6">可能需要人脸 (如仅GPS/WiFi报到失败，可尝试上传)</span>
                </div>
                 <div class="info-row" v-if="item.iCollectWifi === 1">
                    <n-icon :component="Wifi" class="info-icon" />
                    <span class="info-text">需连接特定WiFi</span>
                </div>
                 <div class="info-row" v-if="item.iCollectGPS === 1">
                    <n-icon :component="Location" class="info-icon" />
                    <span class="info-text">需校验GPS位置</span>
                </div>
            </div>

            <div class="card-footer">
                <n-button 
                    v-if="item.signStatus === 0" 
                    type="primary" 
                    block 
                    secondary
                    strong
                    @click="openSignModal(item)"
                    class="action-btn"
                >
                    立即报到
                </n-button>
                <n-button v-else-if="item.signStatus === 1" disabled block dashed type="success">
                    已完成
                </n-button>
                <n-button v-else disabled block dashed>
                    {{ item.signStatusText }}
                </n-button>
            </div>
        </div>
      </div>

      <!-- Empty State: No Results after Search -->
      <div v-else-if="!loading && hasSearched" class="empty-state fade-in-up" style="animation-delay: 0.2s">
        <n-empty description="暂无需要报到的活动" size="large">
            <template #icon>
                <n-icon size="60" color="#e0e0e0">
                    <FolderOpenOutline />
                </n-icon>
            </template>
                <template #extra>
                <n-button v-if="isDebugMode" size="small" type="info" dashed @click="generateMockData">
                    生成模拟数据
                </n-button>
            </template>
        </n-empty>
      </div>

      <!-- Initial State: Before Search -->
      <div v-else-if="!loading && !hasSearched" class="empty-state fade-in-up" style="animation-delay: 0.2s">
         <n-empty description="请输入学号并点击查询" size="large">
            <template #icon>
                <n-icon size="60" color="#e0e0e0">
                    <Search />
                </n-icon>
            </template>
         </n-empty>
      </div>

    </main>

    <!-- Footer -->
    <footer class="app-footer fade-in-up" style="animation-delay: 0.3s">
        <div class="copyright">
            <span class="version-tag">v{{ pkg.version }}</span>
            © {{ new Date().getFullYear() }} SYSU Sign-in Helper
        </div>
    </footer>

    <!-- Disclaimer Modal -->
    <n-modal
        v-model:show="showDisclaimerModal"
        preset="dialog"
        title="使用须知"
        :mask-closable="false"
        :close-on-esc="false"
        class="disclaimer-modal duck-bg"
        style="height: 500px; display: flex; flex-direction: column;"
    >
        <template #icon>
            <n-icon size="30" color="#f0a020"><WarningOutline /></n-icon>
        </template>
        
        <div class="disclaimer-container">
            <n-scrollbar style="max-height: 350px">
                <div class="disclaimer-content">
                    <p>
                        🔒 <strong>实现原理</strong><br>
                        本工具复刻“企业微信-学生报到”小程序，实现了完全一致的报到功能。您的请求将直接发送至学校服务器，数据格式与签名逻辑均与小程序保持严格同步，确保报到记录真实有效。
                    </p>
                    <p>
                        🛡️ <strong>纯前端运行</strong><br>
                        本工具所有逻辑均在您的浏览器中执行。您的个人信息仅保存在浏览器中，提交时直接提交至学校服务器，不保存至任何第三方服务器。
                    </p>
                    <p>
                        ⚠️ <strong>仅供学习</strong><br>
                        本工具仅供技术研究与交流使用，请勿用于任何违反校规或法律的用途。
                    </p>
                    <p>
                        ⚖️ <strong>责任声明</strong><br>
                        使用本工具产生的任何后果由用户自行承担。
                    </p>
                </div>
            </n-scrollbar>
        </div>

        <template #action>
            <div class="disclaimer-actions">
                <n-checkbox v-model:checked="dontShowAgain">不再提示</n-checkbox>
                <n-button type="primary" @click="handleDisclaimerConfirm">
                    我已知晓
                </n-button>
            </div>
        </template>
    </n-modal>

    <!-- Sign Modal -->
    <n-modal 
        v-model:show="showSignModal" 
        preset="card" 
        title="报到信息填写" 
        style="width: 95%; max-width: 500px"
        :bordered="false"
        class="custom-modal duck-bg"
    >
      <template #header-extra>
        <n-icon size="20" color="#666"><CreateOutline /></n-icon>
      </template>
      
      <n-form size="large">
        <n-form-item label="选择校区 (快速定位)">
          <n-select 
            v-model:value="formModel.campus" 
            :options="campusOptions" 
            @update:value="handleCampusChange"
            placeholder="请选择校区"
          >
            <template #prefix>
                <n-icon :component="SchoolOutline" />
            </template>
          </n-select>
        </n-form-item>
        
        <n-form-item label="位置微调 (拖动标记)">
          <div class="map-container">
             <!-- Tianditu Map Component -->
             <tdt-map 
                ref="mapRef"
                :center="mapCenter" 
                :zoom="zoom" 
                :loadConfig="mapConfig"
                class="tdt-map-view"
             >
                <tdt-marker 
                    :position="mapCenter" 
                    @dragend="onMarkerDragEnd" 
                    :draggable="true"
                ></tdt-marker>
             </tdt-map>
             <div class="map-overlay">
                <n-icon :component="Location" color="#d03050" />
                <span>{{ formModel.location.lat.toFixed(5) }}, {{ formModel.location.lng.toFixed(5) }}</span>
             </div>
          </div>
        </n-form-item>

        <n-form-item label="WiFi 名称">
          <n-input v-model:value="formModel.wifiName" placeholder="SYSU-Secure">
             <template #prefix>
                <n-icon :component="Wifi" />
             </template>
          </n-input>
        </n-form-item>

        <n-form-item label="人脸照片">
          <div class="upload-area">
            <div class="upload-btn-wrapper">
                <n-button dashed block class="upload-btn">
                    <template #icon><n-icon :component="ImageOutline" /></template>
                    {{ formModel.imagePreview ? '重新上传' : '上传照片' }}
                </n-button>
                <input type="file" accept="image/*" @change="handleImageUpload" class="file-input" />
            </div>

            <div v-if="formModel.imagePreview" class="image-preview">
                <img :src="formModel.imagePreview" alt="Preview" />
            </div>

            <div v-if="currentActivity?.isNeedFace !== 1" class="face-hint">
                <n-icon :component="AlertCircle" color="#f0a020" size="14" />
                <span>当前活动未强制要求人脸，但如仅GPS/WiFi报到失败，可尝试上传人脸照片后重试</span>
            </div>
          </div>
        </n-form-item>
      </n-form>
      
      <template #footer>
        <n-button type="primary" block size="large" @click="handlePreSubmit" class="submit-btn">
            下一步：预览提交
            <template #icon><n-icon :component="ArrowForwardCircleOutline" /></template>
        </n-button>
      </template>
    </n-modal>

    <!-- Confirm Modal -->
    <n-modal 
        v-model:show="showConfirmModal" 
        preset="dialog" 
        title="确认提交信息"
        type="info"
    >
      <template #icon>
        <n-icon size="30" color="#005f33"><CheckmarkCircle /></n-icon>
      </template>
      
      <n-descriptions bordered column="1" label-placement="left" :content-style="{'text-align': 'right'}">
        <n-descriptions-item label="活动名称">
          <strong>{{ currentActivity?.name }}</strong>
        </n-descriptions-item>
        <n-descriptions-item label="地图选点 (WGS84)">
          {{ formModel.location.lat.toFixed(5) }}, {{ formModel.location.lng.toFixed(5) }}
          <div style="font-size: 12px; color: #999">浏览器/天地图原始坐标</div>
        </n-descriptions-item>
        <n-descriptions-item label="实际提交 (GCJ02)" v-if="currentActivity?.iCollectGPS === 1">
          {{ gcjLocation.lat.toFixed(5) }}, {{ gcjLocation.lng.toFixed(5) }}
          <div style="font-size: 12px; color: #999">加密后提交至学校服务器</div>
        </n-descriptions-item>
        <n-descriptions-item label="WiFi">
          {{ formModel.wifiName }}
        </n-descriptions-item>
        <n-descriptions-item label="人脸认证">
          <n-tag :type="formModel.image ? 'success' : 'default'" size="small">
             {{ formModel.image ? '将提交人脸' : '不提交' }}
          </n-tag>
        </n-descriptions-item>
      </n-descriptions>
      
      <template #action>
        <n-button @click="showConfirmModal = false" ghost>取消</n-button>
        <n-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isDebugMode ? '确认提交 (模拟)' : '确认提交' }}
        </n-button>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { 
  NCard, NInput, NButton, NTag, NSpin,
  NModal, NForm, NFormItem, NSelect,
  useMessage, NDescriptions, NDescriptionsItem, NEmpty,
  NIcon, NTooltip, NCheckbox, NScrollbar
} from 'naive-ui'
import { TdtMap, TdtMarker } from 'vue-tianditu' 
import { wgs84togcj02 } from '../utils/coord'
import api from '../api'
import pkg from '../../package.json'

// Icons
import {
  Bug, Person, Search,
  CheckmarkCircle, AlertCircle, TimeOutline,
  CameraOutline, FolderOpenOutline, Location,
  Wifi, ImageOutline, CreateOutline, SchoolOutline,
  ArrowForwardCircleOutline, WarningOutline
} from '@vicons/ionicons5'

const message = useMessage()
// const isDev = import.meta.env.DEV

// --- State ---
const personCode = ref(localStorage.getItem('sysu_person_code') || '')
const loading = ref(false)
const hasSearched = ref(false)
const activityList = ref([])
const showSignModal = ref(false)
const showDisclaimerModal = ref(false)
const dontShowAgain = ref(false)
const currentActivity = ref(null)
const submitting = ref(false)
const showConfirmModal = ref(false)
const zoom = ref(15)
const isDebugMode = ref(false) 
const mapRef = ref(null)

// Tianditu Config
const TIANDITU_TOKEN = 'd11947e0236882bee8bc6a22ddaef34a'
const mapConfig = {
    v: '4.0',
    tk: TIANDITU_TOKEN
}

// Check Disclaimer Status
if (!localStorage.getItem('sysu_signin_disclaimer_acknowledged')) {
    showDisclaimerModal.value = true
}

// Form State
const formModel = reactive({
  campus: null,
  wifiName: 'SYSU-Secure',
  location: { lat: 23.10046, lng: 113.29473 }, 
  image: null, 
  imagePreview: null 
})

// Tianditu uses [lng, lat]
const mapCenter = computed(() => [formModel.location.lng, formModel.location.lat])

// Computed GCJ02 location for display
const gcjLocation = computed(() => {
    const [lng, lat] = wgs84togcj02(formModel.location.lng, formModel.location.lat)
    return { lng, lat }
})

// Campus Options
const campusOptions = [
  { label: '广州校区南校园', value: 'south', lat: 23.10046, lng: 113.29473 },
  { label: '广州校区北校园', value: 'north', lat: 23.13028, lng: 113.28426 },
  { label: '广州校区东校园', value: 'east', lat: 23.06887, lng: 113.38616 },
  { label: '珠海校区', value: 'zhuhai', lat: 22.35420, lng: 113.58147 },
  { label: '深圳校区', value: 'shenzhen', lat: 22.809, lng: 113.96290 }
]

// --- Actions ---

const handleDisclaimerConfirm = () => {
    if (dontShowAgain.value) {
        localStorage.setItem('sysu_signin_disclaimer_acknowledged', 'true')
    }
    showDisclaimerModal.value = false
}

const fetchList = async () => {
  if (!personCode.value && !isDebugMode.value) {
    message.warning('请输入学号')
    return
  }
  
  loading.value = true
  hasSearched.value = true
  if (personCode.value) {
    localStorage.setItem('sysu_person_code', personCode.value)
  }
  
  try {
    if (isDebugMode.value && !personCode.value) {
      setTimeout(generateMockData, 500) // Simulate network delay
      return
    }

    const res = await api.getActivityList(personCode.value)
    if (res.code === 1) {
      // API returns { data: { rows: [...] } }
      // We need to map the fields to our component's expected format
      const rawList = res.data?.rows || []
      const now = new Date().getTime()
      
      activityList.value = rawList.map(item => {
        // Parse dates
        const startTimeSec = new Date(item.sActStartTimeSec.replace(/-/g, '/')).getTime()
        const endTimeSec = new Date(item.sActEndTimeSec.replace(/-/g, '/')).getTime()
        
        // Determine status
        // iSignStatus: 1 = uncompleted/unknown, 2 = completed
        // sSignStatus: "未开始", "进行中" etc from API (if available)
        
        let status
        let statusText

        if (item.iSignStatus === 3) {
            status = 1
            statusText = '已完成'
        } else {
            // Not completed, check time
            if (now < startTimeSec) {
                status = -1
                statusText = '未开始'
            } else if (now > endTimeSec) {
                status = -2
                statusText = '已结束'
            } else {
                status = 0
                statusText = '进行中' // or '未完成'
            }
        }

        return {
            id: item.sActId,
            name: item.sActName,
            startTime: item.sActStartTime,
            endTime: item.sActEndTime,
            dActStartDate: item.dActStartDate,
            dActEndDate: item.dActEndDate,
            dActStartTime: item.dActStartTime,
            dActEndTime: item.dActEndTime,
            signStatus: status,
            signStatusText: statusText,
            isNeedFace: Number(item.isNeedFace) || 0,
            iCollectWifi: item.iCollectWifi,
            iCollectGPS: item.iCollectGPS,
            originalItem: item
        }
      })
    } else {
      if (isDebugMode.value) {
        message.warning('API 请求失败，已切换至模拟数据')
        generateMockData()
      } else {
        message.error(res.msg || '获取列表失败')
        activityList.value = [] 
      }
    }
  } catch (err) {
    console.error(err)
    if (isDebugMode.value) {
        message.warning('网络请求失败，已切换至模拟数据')
        generateMockData()
    } else {
        message.error('网络请求失败')
        activityList.value = [] 
    }
  } finally {
    loading.value = false
  }
}

const generateMockData = () => {
  activityList.value = [
    {
      id: 'mock_1',
      name: '模拟体育锻炼打卡 (不需要人脸)',
      startTime: '2023-01-01 08:00',
      endTime: '2025-12-31 22:00',
      signStatus: 0,
      isNeedFace: 0,
      iCollectGPS: 1,
      iCollectWifi: 1
    },
    {
      id: 'mock_2',
      name: '模拟晨读签到 (需要人脸)',
      startTime: '2023-01-01 07:00',
      endTime: '2025-12-31 08:00',
      signStatus: 0,
      isNeedFace: 1,
      iCollectGPS: 1,
      iCollectWifi: 0
    },
    {
      id: 'mock_3',
      name: '模拟讲座签到 (已完成)',
      startTime: '2023-06-01 14:00',
      endTime: '2023-06-01 16:00',
      signStatus: 1,
      isNeedFace: 0
    }
  ]
  message.success('已生成模拟数据')
  loading.value = false
}

const openSignModal = (activity) => {
  currentActivity.value = activity
  showSignModal.value = true
  
  // Reset form
  formModel.campus = null
  formModel.image = null
  formModel.imagePreview = null
  // Default location (South Campus)
  formModel.location = { lat: 23.10046, lng: 113.29473 } 
  zoom.value = 15
}

const handleCampusChange = (val) => {
  const campus = campusOptions.find(c => c.value === val)
  if (campus) {
    // Add random jitter (approx 10-50m)
    const jitter = () => (Math.random() - 0.5) * 0.001
    const newLat = campus.lat + jitter()
    const newLng = campus.lng + jitter()
    
    formModel.location = {
      lat: newLat,
      lng: newLng
    }
    zoom.value = 16
  }
}

const onMarkerDragEnd = (e) => {
  // Tianditu drag event returns { target: { getLngLat: () => { lng, lat } } } or similar
  // Depending on version, it might be e.lnglat. But for vue-tianditu marker dragend:
  // We need to check the event payload.
  // Assuming e.target.getLngLat() works if e is the marker object, or e.lnglat if it's an event.
  // Let's safe check.
  try {
      if (e && e.target && e.target.getLngLat) {
          const lnlat = e.target.getLngLat();
          formModel.location = { lat: lnlat.lat, lng: lnlat.lng }
      } else if (e && e.lnglat) {
          formModel.location = { lat: e.lnglat.lat, lng: e.lnglat.lng }
      }
  } catch (error) {
      console.error("Map drag error", error)
  }
}

const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
        message.error('图片大小不能超过 5MB')
        return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
        formModel.imagePreview = e.target.result // Data URL
        // If API needs base64 without prefix, strip it
        formModel.image = e.target.result.split(',')[1] 
    }
    reader.readAsDataURL(file)
}

const handlePreSubmit = () => {
    showConfirmModal.value = true
}

const handleSubmit = async () => {
    submitting.value = true
    try {
        if (isDebugMode.value) {
            await new Promise(r => setTimeout(r, 1000))
            message.success('模拟提交成功')
            showConfirmModal.value = false
            showSignModal.value = false
            // Update mock status
            currentActivity.value.signStatus = 1
            return
        }

        // 0. 人脸照片为可选项，已在 UI 层放宽限制
        // 1. Submit Position
        // Prepare params based on activity requirements
        const { iCollectGPS, iCollectWifi } = currentActivity.value

        let finalLng = ''
        let finalLat = ''
        if (iCollectGPS === 1) {
            // Convert WGS84 (Browser/Map) to GCJ02 (Mini Program Standard)
            const [gcjLng, gcjLat] = wgs84togcj02(formModel.location.lng, formModel.location.lat)
            finalLng = gcjLng
            finalLat = gcjLat
        }

        let finalWifi = ''
        if (iCollectWifi === 1) {
             finalWifi = formModel.wifiName || ''
        }

        const posRes = await api.submitPosition(
            personCode.value,
            currentActivity.value.id,
            finalWifi,
            finalLng,
            finalLat
        )

        if (posRes.code !== 1) {
            throw new Error(posRes.msg || '位置提交失败')
        }

        // 2. Submit Face (if photo was selected)
        if (formModel.image) {
            const faceRes = await api.submitSignFace(personCode.value, currentActivity.value.id, formModel.image)
            if (faceRes.code !== 1) {
                // 如果人脸提交失败，提示错误
                throw new Error(faceRes.msg || '人脸提交失败')
            }
        }

        // 所有步骤成功
        message.success('报到成功')
        showConfirmModal.value = false
        showSignModal.value = false
        fetchList() // 刷新列表

    } catch (err) {
        console.error(err)
        // 区分错误类型，给出更友好的提示
        let errMsg = err.message || '提交发生错误'
        if (errMsg.includes('位置')) {
            message.error(`位置校验失败: ${errMsg}`)
        } else if (errMsg.includes('人脸')) {
            message.error(`人脸认证失败: ${errMsg}`)
        } else {
            message.error(errMsg)
        }
    } finally {
        submitting.value = false
    }
}
</script>

<style>
/* Global Modal Styles (Non-scoped for teleported modals) */

/* Duck Background for Modals */
.duck-bg {
    overflow: hidden;
}

.duck-bg .n-dialog__content, 
.duck-bg .n-card__content {
    position: relative;
    z-index: 1;
}

.duck-bg::before {
    content: "";
    position: absolute;
    bottom: -10px;
    left: -10px;
    width: 300px;
    height: 300px;
    background-image: url(../assets/duck.png);
    background-size: contain;
    background-repeat: no-repeat;
    opacity: 0.10;
    z-index: 0;
    pointer-events: none;
    transform: rotate(15deg);
}

.version-tag {
    display: inline-block;
    background-color: rgba(0, 0, 0, 0.05);
    color: #666;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12px;
    margin-right: 8px;
    font-family: monospace;
    border: 1px solid rgba(0,0,0,0.1);
}

/* Disclaimer Modal Styles */
.disclaimer-modal {
    width: 90%;
    max-width: 500px;
    /* Fixed height is set in style attribute to ensure flex container works */
}

.disclaimer-container {
    flex: 1;
    overflow: hidden; /* Let NScrollbar handle overflow */
}

.disclaimer-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.disclaimer-content {
    padding: 10px 0;
}

.disclaimer-content p {
    margin-bottom: 16px;
    line-height: 1.7;
    font-size: 16px;
    color: #333;
}

.disclaimer-content strong {
    color: #000;
    font-weight: 600;
}
</style>

<style scoped>
.home-container {
    padding: 60px 20px 40px;
    max-width: 600px;
    margin: 0 auto;
    min-height: 100vh;
}

/* Header */
.app-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding: 0 8px;
}

.logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
}

.titles {
    display: flex;
    flex-direction: column;
}

.main-title {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    color: var(--primary-color);
    line-height: 1.2;
}

.sub-title {
    font-size: 12px;
    color: var(--text-color-secondary);
    letter-spacing: 1px;
}

/* Search */
.search-card {
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
}

.search-section {
    margin-bottom: 24px;
}

.input-wrapper {
    display: flex;
    gap: 12px;
}

.search-input {
    flex: 1;
}

.search-btn {
    padding: 0 24px;
    font-weight: bold;
}

/* Loading */
.loading-state {
    padding: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    color: var(--text-color-secondary);
}


/* Activity Grid */
.activity-grid {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding-bottom: 40px;
}

/* Geek & Hack Styles */
@font-face {
    font-family: 'GeekMono';
    src: local('Courier New'), local('Consolas'), monospace;
}

.geek-icon {
    font-size: 40px;
    line-height: 1;
    animation: bounce 2s infinite;
    margin-right: 12px;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
}

@keyframes bounce {
    0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
    40% {transform: translateY(-10px);}
    60% {transform: translateY(-5px);}
}

.hack-text {
    font-family: 'GeekMono', monospace;
    font-weight: bold;
    color: #00ff41; /* Terminal Green */
    background: #000;
    padding: 2px 6px;
    border-radius: 4px;
    position: relative;
    display: inline-block;
    letter-spacing: 1px;
    text-shadow: 2px 2px 0px rgba(0,0,0,0.2);
}

.hack-text::after {
    content: '_';
    animation: blink 1s infinite;
}

@keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
}

/* Enhanced Activity Card */
.activity-card {
    background: white;
    border-radius: 16px;
    padding: 16px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    border: 1px solid rgba(0, 95, 51, 0.1); /* SYSU Green tint */
    position: relative;
    overflow: hidden;
}

.activity-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: var(--primary-color);
    opacity: 0;
    transition: opacity 0.3s;
}

.activity-card:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 24px rgba(0, 95, 51, 0.15);
    border-color: var(--primary-color);
}

.activity-card:hover::before {
    opacity: 1;
}

/* Techy Info Text */
.info-text {
    font-family: 'GeekMono', monospace;
    font-size: 0.9em;
    color: #555;
}

/* Disclaimer Tech Style */
.disclaimer-alert {
    border: 1px dashed var(--warning-color);
    background: rgba(255, 255, 255, 0.8) !important;
}

.disclaimer-title {
    font-family: 'GeekMono', monospace;
    font-weight: bold;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
}

.activity-name {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-color);
    line-height: 1.4;
}

.card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 16px;
}

.info-row {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-color-secondary);
    font-size: 13px;
}

.info-icon {
    opacity: 0.7;
}

.card-footer {
    display: flex;
    justify-content: flex-end;
}

/* Modal */
.map-container {
    height: 250px;
    width: 100%;
    border-radius: 12px;
    overflow: hidden;
    position: relative;
    border: 1px solid #eee;
}

.tdt-map-view {
    width: 100%;
    height: 100%;
}

.map-overlay {
    position: absolute;
    bottom: 8px;
    left: 8px;
    background: rgba(255, 255, 255, 0.9);
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.upload-area {
    border: 2px dashed #eee;
    padding: 16px;
    border-radius: 12px;
    text-align: center;
    transition: border-color 0.3s;
}

.upload-area:hover {
    border-color: var(--primary-color);
}

.face-hint {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-top: 10px;
    padding: 8px 10px;
    background: #fffbe6;
    border-radius: 6px;
    font-size: 12px;
    color: #ad6800;
    line-height: 1.5;
}

.face-hint span {
    flex: 1;
}

.upload-btn-wrapper {
    position: relative;
    overflow: hidden;
    display: inline-block;
    width: 100%;
}

.file-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}

.image-preview {
    margin-top: 12px;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #eee;
}

.image-preview img {
    width: 100%;
    height: auto;
    display: block;
}

/* Animations */
.fade-in-up {
  animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  opacity: 0;
  transform: translateY(20px);
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Footer */
.app-footer {
    margin-top: 40px;
    padding-bottom: 20px;
}

.disclaimer-alert {
    border-radius: 12px;
    background-color: rgba(255, 255, 255, 0.8) !important;
    backdrop-filter: blur(5px);
    border: 1px solid rgba(240, 160, 32, 0.2);
}

.disclaimer-title {
    display: flex;
    align-items: center;
    font-weight: bold;
    color: #f0a020;
}

.disclaimer-content {
    font-size: 12px;
    color: var(--text-color-secondary);
    line-height: 1.6;
}

.disclaimer-content p {
    margin: 4px 0;
}

.copyright {
    text-align: center;
    margin-top: 16px;
    font-size: 12px;
    color: #999;
}
</style>
