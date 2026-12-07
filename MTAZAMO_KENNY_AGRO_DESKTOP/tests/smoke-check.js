const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const server = fs.readFileSync(path.join(root, 'backend', 'server.js'), 'utf8');
const schema = fs.readFileSync(path.join(root, 'backend', 'schema.sql'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'frontend', 'index.html'), 'utf8');
const checks = [
  ['company-isolated auth', server.includes("where c.id=$1 and uc.user_id=$2 and c.active=true")],
  ['user administration', server.includes("app.post('/api/users'") && server.includes("app.patch('/api/users/:id'")],
  ['POS transaction endpoint', server.includes("app.post('/api/c/pos/complete-sale'")],
  ['partial payment receivable posting', server.includes("if(outstanding>0)lines.push([amap['1100'],outstanding,0,'Accounts receivable'])")],
  ['production completion workflow', server.includes("app.post('/api/c/production-orders/:id/complete'")],
  ['BOM component workflow', server.includes("app.post('/api/c/production-boms/:id/lines'")],
  ['payroll approval and payment workflow', server.includes("app.post('/api/c/payroll/:id/approve'") && server.includes("app.post('/api/c/payroll/:id/mark-paid'")],
  ['expense approval and payment workflow', server.includes("app.post('/api/c/expenses/:id/approve'") && server.includes("app.post('/api/c/expenses/:id/pay'")],
  ['company contact fields', schema.includes('ALTER TABLE companies ADD COLUMN IF NOT EXISTS address text;') && schema.includes('ALTER TABLE companies ADD COLUMN IF NOT EXISTS phone text;')],
  ['master data timestamps', ['branches','warehouses','products','customers','suppliers','employees','vehicles'].every(t => schema.includes(`ALTER TABLE ${t} ADD COLUMN IF NOT EXISTS created_at`))],
  ['desktop user management navigation', ui.includes("['users','Users & Roles']")],
  ['desktop production management navigation', ui.includes("['production_orders','Production Orders']") && ui.includes("['production_boms','BOM & Recipes']")]
];
let failed = false;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed = true; }
if (failed) process.exit(1);
console.log(`All ${checks.length} static smoke checks passed. Database integration and printer hardware still require environment-specific verification.`);
