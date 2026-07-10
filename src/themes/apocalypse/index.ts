import './theme.scss'
import type { ThemeConfig } from '../../types/theme'

const apocalypse: ThemeConfig = {
  id: 'apocalypse',
  name: 'Apocalypse',
  textColor: '#58595b',
  accentColor: '#cd9524',
  emColor: '#cd9524',
  backgrounds: {
    front: 'images/apoc/2e_apoc_model_front.jpg',
    back: 'images/apoc/2e_apoc_model_back.jpg',
  },
  overlayImage: 'images/apoc/2e_apoc_statbox.png',
  title: { align: 'center', fontSize: '2em', rotate: true, hidden: false },
  cardTypeOverrides: {
    vehicle_large: {
      backgrounds: {
        front: 'images/apoc/2e_apoc_vehicle_large_front.png',
        back: 'images/apoc/2e_apoc_vehicle_large_back.png',
      },
    },
  },
}

export default apocalypse
