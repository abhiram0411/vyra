const root=document.documentElement
try {
root.dataset.theme=localStorage.getItem('vyra-theme')==='dark'?'dark':'light'
root.dataset.motion=localStorage.getItem('vyra-motion')==='reduce'?'reduce':'full'
} catch { root.dataset.theme='light' }
if(location.pathname.startsWith('/app')){const m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.append(m)}
