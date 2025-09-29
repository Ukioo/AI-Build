// 通用类型定义
export type Theme = 'light' | 'dark'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export type Language = 'javascript' | 'typescript' | 'vue' | 'html' | 'css' | 'scss'

// 指南内容数据模型
export interface Guide {
  id: string
  title: string
  description: string
  content: string
  category: string
  level: Level
  tags: string[]
  order: number
  lastUpdated: Date
  readingTime: number
  author?: string
}

// 代码示例数据模型
export interface CodeExample {
  id: string
  title: string
  description: string
  template: string
  script: string
  style: string
  category: string
  difficulty: Level
  dependencies: string[]
  tags: string[]
  author?: string
  createdAt: Date
}

// API文档数据模型
export interface ApiDoc {
  id: string
  name: string
  type: 'function' | 'component' | 'directive' | 'composable'
  signature: string
  description: string
  parameters?: Parameter[]
  returns?: Return
  examples: CodeExample[]
  category: string
  since?: string
  deprecated?: boolean
}

export interface Parameter {
  name: string
  type: string
  required: boolean
  default?: string
  description: string
}

export interface Return {
  type: string
  description: string
}

// 导航数据模型
export interface NavItem {
  id: string
  title: string
  path: string
  icon?: string
  children?: NavItem[]
  external?: boolean
  badge?: string
}

// 搜索结果数据模型
export interface SearchResult {
  id: string
  title: string
  description: string
  type: 'guide' | 'example' | 'api'
  path: string
  matches: string[]
  score: number
}

// 用户进度数据模型
export interface UserProgress {
  guideId: string
  completed: boolean
  lastVisited: Date
  timeSpent: number
  bookmarked: boolean
}

// 用户偏好设置
export interface UserPreferences {
  theme: Theme
  fontSize: 'small' | 'medium' | 'large'
  animations: boolean
  autoSave: boolean
  showLineNumbers: boolean
  wordWrap: boolean
}

// 组件Props类型
export interface GuideCardProps {
  guide: Guide
  compact?: boolean
}

export interface CodeEditorProps {
  code: string
  language: Language
  title?: string
  editable?: boolean
  showPreview?: boolean
  height?: string | number
}

export interface LiveDemoProps {
  template: string
  script: string
  style: string
  autoRun?: boolean
  editable?: boolean
}

export interface SearchBoxProps {
  placeholder?: string
  autofocus?: boolean
  debounceMs?: number
}

export interface ThemeToggleProps {
  size?: 'small' | 'medium' | 'large'
  showLabel?: boolean
}

// 事件类型
export interface SearchEvent {
  query: string
  filters?: string[]
  timestamp: Date
}

export interface NavigationEvent {
  from: string
  to: string
  timestamp: Date
}

// 响应式断点类型
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

// 动画类型
export type AnimationType = 'fade' | 'slide' | 'scale' | 'bounce' | 'rotate'

// 状态类型
export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

// 错误类型
export interface AppError {
  code: string
  message: string
  details?: unknown
  timestamp: Date
}