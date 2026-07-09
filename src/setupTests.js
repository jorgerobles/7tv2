// Ensure #root exists for modules that reference it at import time (index.js)
const root = document.createElement('div');
root.id = 'root';
document.body.appendChild(root);
