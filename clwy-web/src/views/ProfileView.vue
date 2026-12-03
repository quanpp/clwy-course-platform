<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyLikes } from '../api/like'
import { updateAccount, updateInfo } from '../api/user'
import CourseCard from '../components/CourseCard.vue'
import Pagination from '../components/Pagination.vue'
import { useUserStore } from '../stores/user'
import type { Course } from '../types'
import { assetUrl } from '../utils/asset'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const courses = ref<Course[]>([])
const pagination = ref({ total: 0, currentPage: 1, pageSize: 10 })
const loading = ref(true)
const error = ref('')

const page = computed(() => Number(route.query.page) || 1)
const pageSize = computed(() => {
  const n = Number(route.query.pageSize)
  return n > 0 && n <= 50 ? n : 10
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getMyLikes({ currentPage: page.value, pageSize: pageSize.value })
    courses.value = data.courses
    pagination.value = data.pagination
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch([page, pageSize], load, { immediate: true })

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } })
}

const sexText = computed(() => {
  const map: Record<number, string> = { 0: '男', 1: '女', 2: '未选择' }
  return map[userStore.user?.sex ?? 2]
})

// 头像没上传时用昵称首字兜底（中文 slice(0,1) 也是安全的）
const avatarText = computed(() =>
  (userStore.user?.nickname || userStore.user?.username || '?').slice(0, 1),
)

const editing = ref(false)
const form = ref({ nickname: '', company: '', introduce: '', sex: 2 })
const saving = ref(false)
const saveError = ref('')

// 进入编辑前把当前值填进表单，不然输入框是空的
function startEdit() {
  const u = userStore.user
  form.value = {
    nickname: u?.nickname || '',
    company: u?.company || '',
    introduce: u?.introduce || '',
    sex: u?.sex ?? 2,
  }
  saveError.value = ''
  editing.value = true
}

// 用户一改动表单就把上次的错误清掉，不然改对了提示还挂在上面
// deep: true 是必须的，form 是个对象，浅监听只有整个对象被替换才会触发
watch(form, () => { saveError.value = '' }, { deep: true })

async function save() {
  saveError.value = ''
  // 昵称是展示用的名字，空掉导航栏就没东西显示了，前端先拦一道
  if (!form.value.nickname.trim()) {
    saveError.value = '昵称不能为空'
    return
  }

  saving.value = true
  try {
    const { data } = await updateInfo(form.value)
    // 必须同步 store，否则资料卡变了、导航栏还是旧昵称
    userStore.setUser(data.user)
    editing.value = false
  } catch (e) {
    saveError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}

// 账号接口能改三样：用户名、邮箱、密码，全都可以不填（只验原密码）
const account = ref({ oldPassword: '', username: '', email: '', password: '', confirm: '' })
const accSaving = ref(false)
const accError = ref('')
const accOk = ref('')

// 一改表单就清掉上次的提示，成功和失败都清
watch(
  account,
  () => {
    accError.value = ''
    accOk.value = ''
  },
  { deep: true },
)

async function changeAccount() {
  accError.value = ''
  accOk.value = ''

  if (!account.value.oldPassword) {
    accError.value = '请输入原密码'
    return
  }
  if (!account.value.username && !account.value.email && !account.value.password) {
    accError.value = '用户名、邮箱、新密码至少填一项'
    return
  }
  // 密码是可选字段，填了才校验，不填就是不修改
  if (account.value.password) {
    if (account.value.password.length < 6) {
      accError.value = '新密码至少 6 位'
      return
    }
    if (account.value.password !== account.value.confirm) {
      accError.value = '两次输入的新密码不一致'
      return
    }
  }

  // 空字符串不放进请求体：后端 pickAccountBody 用 if 判断，
  // 空值本来也会被丢掉，这里显式过滤让请求更干净
  const body: Parameters<typeof updateAccount>[0] = { oldPassword: account.value.oldPassword }
  if (account.value.username) body.username = account.value.username
  if (account.value.email) body.email = account.value.email
  if (account.value.password) body.password = account.value.password

  accSaving.value = true
  try {
    const { data } = await updateAccount(body)
    // 用户名/邮箱变了也要同步，导航栏和资料卡都读 store
    userStore.setUser(data.user)
    accOk.value = '账号信息已更新'
    account.value = { oldPassword: '', username: '', email: '', password: '', confirm: '' }
  } catch (e) {
    accError.value = (e as Error).message
  } finally {
    accSaving.value = false
  }
}
</script>

<template>
  <section class="profile">
    <img
      v-if="userStore.user?.avatar"
      :src="assetUrl(userStore.user.avatar)"
      class="avatar"
      alt="头像"
    />
    <div v-else class="avatar placeholder">{{ avatarText }}</div>

    <div class="info">
      <template v-if="!editing">
        <h1 class="name">{{ userStore.user?.nickname || userStore.user?.username }}</h1>
        <p class="line">用户名：{{ userStore.user?.username }}</p>
        <p class="line">邮箱：{{ userStore.user?.email }}</p>
        <p class="line">性别：{{ sexText }}</p>
        <p v-if="userStore.user?.company" class="line">公司：{{ userStore.user.company }}</p>
        <p v-if="userStore.user?.introduce" class="intro">{{ userStore.user.introduce }}</p>
        <p v-else class="intro empty">这个人很懒，什么都没写</p>
        <button class="edit-btn" @click="startEdit">编辑资料</button>
      </template>

      <form v-else class="form" @submit.prevent="save">
        <label class="field">
          <span>昵称</span>
          <!-- maxlength 是产品级限制，比数据库的 255 短得多，为了显示不破版 -->
          <input v-model="form.nickname" class="input" maxlength="20" placeholder="最多 20 字" />
        </label>
        <label class="field">
          <span>公司</span>
          <input v-model="form.company" class="input" maxlength="30" placeholder="最多 30 字" />
        </label>
        <label class="field">
          <span>性别</span>
          <!-- .number 必须加：select 的 value 默认是字符串 "0"，后端要数字 -->
          <select v-model.number="form.sex" class="input">
            <option :value="0">男</option>
            <option :value="1">女</option>
            <option :value="2">未选择</option>
          </select>
        </label>
        <label class="field">
          <span>自我介绍</span>
          <textarea
            v-model="form.introduce"
            class="input textarea"
            rows="3"
            maxlength="100"
            placeholder="最多 100 字"
          />
        </label>
        <p v-if="saveError" class="error">{{ saveError }}</p>
        <div class="actions">
          <button class="btn" :disabled="saving">{{ saving ? '保存中…' : '保存' }}</button>
          <button type="button" class="btn ghost" @click="editing = false">取消</button>
        </div>
      </form>
    </div>
  </section>

  <section class="block">
    <h2 class="block-title">账号安全</h2>
    <p class="hint">用户名、邮箱、新密码都可以不填，只填想改的那几项。改任何一项都要先验原密码。</p>
    <form class="form" @submit.prevent="changeAccount">
      <label class="field">
        <span>原密码</span>
        <input
          v-model="account.oldPassword"
          class="input"
          type="password"
          autocomplete="current-password"
          placeholder="必填，用来验证身份"
        />
      </label>
      <label class="field">
        <span>新用户名</span>
        <input
          v-model="account.username"
          class="input"
          maxlength="20"
          autocomplete="username"
          :placeholder="`当前：${userStore.user?.username || ''}`"
        />
      </label>
      <label class="field">
        <span>新邮箱</span>
        <input
          v-model="account.email"
          class="input"
          type="email"
          maxlength="60"
          autocomplete="email"
          :placeholder="`当前：${userStore.user?.email || ''}`"
        />
      </label>
      <label class="field">
        <span>新密码</span>
        <input
          v-model="account.password"
          class="input"
          type="password"
          autocomplete="new-password"
          placeholder="不修改就留空"
        />
      </label>
      <label class="field">
        <span>确认新密码</span>
        <input
          v-model="account.confirm"
          class="input"
          type="password"
          autocomplete="new-password"
          placeholder="再输一次"
        />
      </label>
      <p v-if="accError" class="error">{{ accError }}</p>
      <p v-if="accOk" class="ok">{{ accOk }}</p>
      <div class="actions">
        <button class="btn" :disabled="accSaving">{{ accSaving ? '提交中…' : '保存修改' }}</button>
      </div>
    </form>
  </section>

  <section class="block">
    <h2 class="block-title">我赞过的课程（{{ pagination.total }}）</h2>

    <div v-if="loading" class="tip">加载中…</div>
    <div v-else-if="error" class="tip error">{{ error }}</div>
    <div v-else-if="courses.length === 0" class="tip">还没有赞过任何课程</div>

    <template v-else>
      <div class="grid">
        <CourseCard v-for="course in courses" :key="course.id" :course="course" />
      </div>
      <Pagination
        :total="pagination.total"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        @change="changePage"
      />
    </template>
  </section>
</template>

<style scoped>
.profile {
  display: flex;
  gap: 24px;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.avatar {
  flex: 0 0 88px;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar.placeholder {
  display: grid;
  place-items: center;
  background: #eef4ff;
  color: #1e80ff;
  font-size: 32px;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 22px;
  margin-bottom: 10px;
  /* 长单词/长串没有空格也不换行，会撑破容器，必须加这条 */
  overflow-wrap: anywhere;
}

.line {
  font-size: 14px;
  color: #666;
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.intro {
  margin-top: 8px;
  font-size: 14px;
  color: #444;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.intro.empty {
  color: #bbb;
}

.block {
  margin-top: 24px;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.block-title {
  font-size: 18px;
  margin-bottom: 16px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.tip {
  padding: 40px 0;
  text-align: center;
  color: #999;
}

.error {
  font-size: 13px;
  color: #e74c3c;
}

.ok {
  font-size: 13px;
  color: #1d9e75;
}

.hint {
  margin-bottom: 14px;
  font-size: 13px;
  color: #999;
  line-height: 1.6;
}

.edit-btn {
  margin-top: 12px;
  padding: 6px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 16px;
  background: #fff;
  color: #666;
  cursor: pointer;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 14px;
  color: #666;
}

.field > span {
  flex: 0 0 64px;
  padding-top: 10px;
}

.input {
  flex: 1;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
  font-size: 14px;
}

.input:focus {
  border-color: #1e80ff;
}

.textarea {
  height: auto;
  padding: 8px 12px;
  resize: vertical;
  font-family: inherit;
}

.actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 8px 24px;
  border: none;
  border-radius: 4px;
  background: #1e80ff;
  color: #fff;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn.ghost {
  background: #fff;
  border: 1px solid #dcdfe6;
  color: #666;
}
</style>
