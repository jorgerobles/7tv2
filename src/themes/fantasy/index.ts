import './theme.scss'
import type { ThemeConfig } from '../../types/theme'

const fantasy: ThemeConfig = {
  id: 'fantasy',
  name: 'Fantasy',
  textColor: '#58595b',
  accentColor: '#318bbf',
  emColor: '#318bbf',
  backgrounds: {
    front: 'images/fantasy/2e_fantasy_model_front2.jpg',
    back: 'images/fantasy/2e_fantasy_model_back.jpg',
  },
  title: { align: 'center', fontSize: '2em', rotate: false, hidden: false },
  weaponIcons: {
    font: '7tv2 fantasy',
    generic: '\u0044',
    range: '\u0048',
    presence: '\u0047',
  },
  cardTypeOverrides: {
    model: {
      pic: { width: '44.2%', height: '31.8%', left: '28.5%', top: '10.8%', borderRadius: '0', border: 'none' },
      stats: { width: '26%', noBackground: true },
    },
  },
}

export default fantasy
