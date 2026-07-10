import './theme.scss'
import type { ThemeConfig } from '../../types/theme'

const eighties: ThemeConfig = {
  id: 'eighties',
  name: 'Eighties',
  textColor: '#000000',
  accentColor: '#000000',
  emColor: '#000000',
  backgrounds: {
    front: 'images/eighties/80s-heroic-star-front.png',
    back: 'images/eighties/80s-heroic-star-back.png',
    roles: {
      star: { front: 'images/eighties/80s-heroic-star-front.png', back: 'images/eighties/80s-heroic-star-back.png' },
      co_star: { front: 'images/eighties/80s-heroic-costar-front.png', back: 'images/eighties/80s-heroic-costar-back.png' },
      'co-star': { front: 'images/eighties/80s-heroic-costar-front.png', back: 'images/eighties/80s-heroic-costar-back.png' },
      extra: { front: 'images/eighties/80s-extras-front.png', back: 'images/eighties/80s-extras-back.png' },
      vehicle: { front: 'images/eighties/80s-vehicle-front.png', back: 'images/eighties/80s-vehicle-back.png' },
    },
  },
  hideSfxRibbon: true,
  title: { align: 'center', fontSize: '2em', rotate: true, hidden: true },
  weaponIcons: {
    font: '7tv2 fantasy',
    generic: '\u0044',
    presence: '\u0047',
  },
  cardTypeOverrides: {
    model: {
      pic: { width: '90%', height: '45%', left: '5%', top: '15%', borderRadius: '0', border: 'none' },
    },
  },
}

export default eighties
