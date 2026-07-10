import './theme.scss'
import type { ThemeConfig } from '../../types/theme'

const core: ThemeConfig = {
  id: 'core',
  name: 'Core',
  textColor: '#000000',
  accentColor: '#862419',
  emColor: '#862419',
  backgrounds: {
    front: 'images/core/2e_front_vanilla.jpg',
    back: 'images/core/2e_back_vanilla.jpg',
  },
  statColors: {
    fight: '#c67229',
    shoot: '#bf452d',
    defence: '#862419',
    mind: '#78a2b2',
    body: '#7f8d73',
    spirit: '#c1912d',
  },
  title: { align: 'left', rotate: false, hidden: false },
  weaponIcons: {
    font: '7tv2 core',
    generic: '\u0043',
    range: '\u0049',
    drive: '\u004b',
  },
}

export default core
