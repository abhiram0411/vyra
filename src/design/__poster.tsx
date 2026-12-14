import React from 'react'
import {createRoot} from 'react-dom/client'
import OrbScene from './OrbScene'
createRoot(document.getElementById('app')!).render(<OrbScene target={{x:.22,y:-.08}} onReady={()=>console.log('READY')} onLost={()=>console.log('lost')}/>)
