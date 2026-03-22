const fs = require('fs');
const path = require('path');

const map = {
  'bg-white': 'dark:bg-slate-900',
  'bg-slate-50': 'dark:bg-slate-950',
  'text-slate-900': 'dark:text-white',
  'text-slate-800': 'dark:text-slate-100',
  'text-slate-700': 'dark:text-slate-200',
  'text-slate-600': 'dark:text-slate-300',
  'text-slate-500': 'dark:text-slate-400',
  'border-slate-200': 'dark:border-white/10',
  'border-slate-100': 'dark:border-white/5',
  'border-slate-300': 'dark:border-white/20',
  'hover:bg-slate-50': 'dark:hover:bg-white/5',
  'hover:bg-slate-100': 'dark:hover:bg-white/10',
  'bg-blue-50': 'dark:bg-blue-900/40',
  'text-blue-700': 'dark:text-blue-400',
  'border-blue-200': 'dark:border-blue-500/30'
};

function processRecursive(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'student') processRecursive(fullPath); // skip student portal
    } else if (fullPath.endsWith('.tsx')) {
      if (file === 'Settings.tsx') continue;
      
      let content = fs.readFileSync(fullPath, 'utf8');
      
      content = content.replace(/className=(["`])([\s\S]*?)\1/g, (match, quote, classes) => {
        let classList = classes.split(/\s+/);
        let newClasses = new Set();
        for (const cls of classList) {
          if (!cls) continue;
          newClasses.add(cls);
          if (map[cls]) {
             newClasses.add(map[cls]);
          }
        }
        return `className=${quote}${Array.from(newClasses).join(' ')}${quote}`;
      });
      fs.writeFileSync(fullPath, content);
      console.log('Processed', fullPath);
    }
  }
}

processRecursive('./components');

let appContent = fs.readFileSync('App.tsx', 'utf8');
appContent = appContent.replace(/className=(["`])([\s\S]*?)\1/g, (match, quote, classes) => {
  let classList = classes.split(/\s+/);
  let newClasses = new Set();
  for (const cls of classList) {
    if (!cls) continue;
    newClasses.add(cls);
    if (map[cls]) newClasses.add(map[cls]);
  }
  return `className=${quote}${Array.from(newClasses).join(' ')}${quote}`;
});
fs.writeFileSync('App.tsx', appContent);
console.log('Processed App.tsx');
