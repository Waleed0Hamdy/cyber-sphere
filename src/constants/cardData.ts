export interface CardItem {
  id: string
  title: string
  description: string
  path: string
}

export const DASHBOARD_CARDS: CardItem[] = [
  {
    id: 'scan',
    title: 'Scan Session',
    description: 'Scan System / Environment for vulnerabilities and threats',
    path: '/sessions',
  },
  {
    id: 'ai',
    title: 'AI Copilot',
    description: 'Smart AI Chat Assistant for security guidance and automation',
    path: '/ai-assistant',
  },
  {
    id: 'tools',
    title: 'Server Tools',
    description: 'Run security tools directly on your server infrastructure',
    path: '/server-tools',
  },
  {
    id: 'sandbox',
    title: 'Sandbox',
    description: 'Isolated sandbox environment for safe execution and analysis',
    path: '/sandbox',
  },
  {
    id: 'upload',
    title: 'Upload Tool',
    description: 'Developer dashboard to submit and manage your security tools',
    path: '/tools/submit',
  },
  {
    id: 'guide',
    title: 'Tool Information',
    description: 'Browse and discover community cybersecurity tools and integrations',
    path: '/marketplace',
  },
]
