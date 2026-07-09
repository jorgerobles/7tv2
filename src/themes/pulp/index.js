import './theme.scss'

/** @type {import('../types').ThemeConfig} */
const pulp = {
  id: 'pulp',
  name: 'Pulp',
  textColor: '#58595b',
  accentColor: '#c07c31',
  emColor: '#c07c31',
  backgrounds: {
    front: 'images/pulp/2e_pulp_model_front.jpg',
    back: 'images/pulp/2e_pulp_model_back.jpg',
  },
  overlayImage: 'images/pulp/2e_pulp_statbox.png',
  title: { align: 'center', fontSize: '2em', rotate: true, hidden: false },
}

export default pulp
