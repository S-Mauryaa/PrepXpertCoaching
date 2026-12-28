import { compareSync } from 'bcryptjs';

interface Env {
  DB: D1Database;
  ASSETS: { fetch(request: Request): Promise<Response> };
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_PASSWORD?: string;
  AUTH_SECRET?: string;
}

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } });

const b64url = (bytes: ArrayBuffer | Uint8Array) => {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  view.forEach(value => binary += String.fromCharCode(value));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromB64url = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
};

async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
}

async function createToken(env: Env) {
  if (!env.AUTH_SECRET) throw new Error('AUTH_SECRET is not configured');
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ role: 'admin', exp: Math.floor(Date.now() / 1000) + 28800 })));
  const signature = b64url(await hmac(env.AUTH_SECRET, payload));
  return `${payload}.${signature}`;
}

async function verifyToken(request: Request, env: Env) {
  if (!env.AUTH_SECRET) return false;
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return false;
  const token = auth.slice(7);
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  const expected = b64url(await hmac(env.AUTH_SECRET, payload));
  if (signature.length !== expected.length) return false;
  let different = 0;
  for (let i = 0; i < signature.length; i++) different |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
  if (different) return false;
  try {
    const claims = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return claims.role === 'admin' && typeof claims.exp === 'number' && claims.exp >= Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

const credentialsMatch = (env: Env, username: string, password: string) => {
  if (!env.ADMIN_USERNAME) return false;
  if (username !== env.ADMIN_USERNAME) return false;
  if (env.ADMIN_PASSWORD_HASH) {
    try { return compareSync(password, env.ADMIN_PASSWORD_HASH); } catch { return false; }
  }
  return Boolean(env.ADMIN_PASSWORD) && password === env.ADMIN_PASSWORD;
};

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const parseJson = (value: unknown, fallback: unknown) => {
  if (typeof value !== 'string') return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
};

const mongo = (row: Record<string, unknown> | null) => {
  if (!row) return null;
  const result: Record<string, unknown> = { ...row };
  if (result.id) result._id = result.id;
  return result;
};

const camelStudent = (row: Record<string, unknown>) => ({
  id: row.id, _id: row.id,
  studentId: row.student_id, name: row.name, class: row.class,
  subjects: parseJson(row.subjects, []), monthlyFee: row.monthly_fee,
  status: row.status, enrollmentStatus: row.enrollment_status, dueDate: row.due_date,
  photoUrl: row.photo_url, gender: row.gender, dob: row.dob, admissionDate: row.admission_date,
  stream: row.stream, mobile: row.mobile, parentName: row.parent_name, parentMobile: row.parent_mobile,
  address: row.address, subjectBatches: parseJson(row.subject_batches, {}),
  subjectStatuses: parseJson(row.subject_statuses, {}), subjectDueDates: parseJson(row.subject_due_dates, {}),
  monthJoined: row.month_joined, attendance: parseJson(row.attendance, {}),
  payments: parseJson(row.payments, []), createdAt: row.created_at, updatedAt: row.updated_at,
});

const camelBatch = (row: Record<string, unknown>) => ({ id: row.id, _id: row.id, time: row.time, days: row.days, class: row.class, createdAt: row.created_at, updatedAt: row.updated_at });
const camelFee = (row: Record<string, unknown>) => ({ id: row.id, _id: row.id, name: row.name, classes: row.classes, baseFee: row.base_fee, createdAt: row.created_at, updatedAt: row.updated_at });
const camelCourse = (row: Record<string, unknown>) => ({ id: row.id, _id: row.id, subjectName: row.subject_name, class: row.class, description: row.description, thumbnailUrl: row.thumbnail_url, createdAt: row.created_at, updatedAt: row.updated_at });
const camelLesson = (row: Record<string, unknown>) => ({ id: row.id, _id: row.id, courseId: row.course_id, title: row.title, description: row.description, topics: parseJson(row.topics, []), oneShots: parseJson(row.one_shots, []), createdAt: row.created_at, updatedAt: row.updated_at });

const camelSettings = (row: Record<string, unknown> | null) => row ? {
  id: row.id, _id: row.id, bankName: row.bank_name, accountNumber: row.account_number,
  ifscCode: row.ifsc_code, upiId: row.upi_id, upiNumber: row.upi_number, upiQrCode: row.upi_qr_code,
  signatureName: row.signature_name, signatureDesignation: row.signature_designation,
  emailJsConfig: parseJson(row.email_js_config, {}), disqusShortname: row.disqus_shortname,
  instituteSettings: parseJson(row.email_js_config, {}),
  createdAt: row.created_at, updatedAt: row.updated_at,
} : null;

async function body(request: Request) {
  const text = await request.text();
  return text ? JSON.parse(text) : {};
}

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/health' && method === 'GET') return json({ status: 'ok', message: 'PrepXpert API is running', timestamp: now(), environment: 'cloudflare-workers' });

  if (path === '/api/auth/login' && method === 'POST') {
    if (!env.AUTH_SECRET) return json({ message: 'Authentication configuration error' }, 503);
    if (!env.ADMIN_USERNAME || (!env.ADMIN_PASSWORD_HASH && !env.ADMIN_PASSWORD)) {
      return json({ message: 'Authentication configuration error' }, 503);
    }
    if (env.ADMIN_PASSWORD_HASH && !/^\$2[aby]\$\d\d\$/.test(env.ADMIN_PASSWORD_HASH)) {
      return json({ message: 'Authentication configuration error' }, 503);
    }
    const data = await body(request);
    if (!credentialsMatch(env, data.username, data.password)) return json({ message: 'Invalid credentials' }, 401);
    return json({ token: await createToken(env) });
  }

  if (path.startsWith('/api/students')) {
    if (path === '/api/students' && method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM students ORDER BY created_at DESC').all();
      return json(results.map(row => camelStudent(row as Record<string, unknown>)));
    }
    const parts = path.split('/').filter(Boolean);
    if (parts.length === 2 && method === 'POST') {
      if (!await verifyToken(request, env)) return json({ message: 'Authentication required' }, 401);
      const d = await body(request);
      let studentId = d.studentId;
      if (!studentId) {
        const date = d.admissionDate ? new Date(d.admissionDate) : new Date();
        const mobile = String(d.mobile || '').replace(/\D/g, '').slice(-4).padStart(4, '0');
        studentId = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}${mobile}`;
        const exists = await env.DB.prepare('SELECT id FROM students WHERE student_id = ?').bind(studentId).first();
        if (exists) studentId = `${studentId}${Math.floor(100 + Math.random() * 900)}`;
      }
      const student = id(), timestamp = now();
      await env.DB.prepare(`INSERT INTO students (id,student_id,name,class,subjects,monthly_fee,status,enrollment_status,due_date,photo_url,gender,dob,admission_date,stream,mobile,parent_name,parent_mobile,address,subject_batches,subject_statuses,subject_due_dates,month_joined,attendance,payments,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(student, studentId, d.name, d.class, JSON.stringify(d.subjects || []), d.monthlyFee, d.status || 'Pending', d.enrollmentStatus || 'Active', d.dueDate || '5', d.photoUrl || null, d.gender || null, d.dob || null, d.admissionDate, d.stream || null, d.mobile || null, d.parentName || null, d.parentMobile || null, d.address || null, JSON.stringify(d.subjectBatches || {}), JSON.stringify(d.subjectStatuses || {}), JSON.stringify(d.subjectDueDates || {}), d.monthJoined || null, JSON.stringify(d.attendance || {}), JSON.stringify(d.payments || []), timestamp, timestamp).run();
      return json(camelStudent((await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(student).first()) as Record<string, unknown>), 201);
    }
    if (parts.length === 3 && parts[2] === 'payments' && method === 'POST') {
      if (!await verifyToken(request, env)) return json({ message: 'Authentication required' }, 401);
      const row = await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first();
      if (!row) return json({ message: 'Student not found' }, 404);
      const payments = parseJson(row.payments, []);
      payments.push(await body(request));
      await env.DB.prepare('UPDATE students SET payments=?,updated_at=? WHERE id=?').bind(JSON.stringify(payments), now(), parts[1]).run();
      return json(camelStudent((await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first()) as Record<string, unknown>), 201);
    }
    if (parts.length === 3 && parts[2] === 'attendance' && method === 'PATCH') {
      if (!await verifyToken(request, env)) return json({ message: 'Authentication required' }, 401);
      const row = await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first();
      if (!row) return json({ message: 'Student not found' }, 404);
      const data = await body(request), attendance = parseJson(row.attendance, {});
      attendance[data.date] = data.status;
      await env.DB.prepare('UPDATE students SET attendance=?,updated_at=? WHERE id=?').bind(JSON.stringify(attendance), now(), parts[1]).run();
      return json(camelStudent((await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first()) as Record<string, unknown>));
    }
    if (parts.length === 2 && method === 'GET') {
      const row = await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first();
      return row ? json(camelStudent(row as Record<string, unknown>)) : json({ message: 'Student not found' }, 404);
    }
    if (parts.length === 2 && ['PUT', 'DELETE'].includes(method)) {
      if (!await verifyToken(request, env)) return json({ message: 'Authentication required' }, 401);
      if (method === 'DELETE') { await env.DB.prepare('DELETE FROM students WHERE id=?').bind(parts[1]).run(); return json({ message: 'Student deleted successfully' }); }
      const d = await body(request), row = await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first();
      if (!row) return json({ message: 'Student not found' }, 404);
      const merge = { ...camelStudent(row as Record<string, unknown>), ...d };
      await env.DB.prepare(`UPDATE students SET name=?,class=?,subjects=?,monthly_fee=?,status=?,enrollment_status=?,due_date=?,photo_url=?,gender=?,dob=?,admission_date=?,stream=?,mobile=?,parent_name=?,parent_mobile=?,address=?,subject_batches=?,subject_statuses=?,subject_due_dates=?,month_joined=?,attendance=?,payments=?,updated_at=? WHERE id=?`)
        .bind(merge.name, merge.class, JSON.stringify(merge.subjects || []), merge.monthlyFee, merge.status || 'Pending', merge.enrollmentStatus || 'Active', merge.dueDate || '5', merge.photoUrl || null, merge.gender || null, merge.dob || null, merge.admissionDate, merge.stream || null, merge.mobile || null, merge.parentName || null, merge.parentMobile || null, merge.address || null, JSON.stringify(merge.subjectBatches || {}), JSON.stringify(merge.subjectStatuses || {}), JSON.stringify(merge.subjectDueDates || {}), merge.monthJoined || null, JSON.stringify(merge.attendance || {}), JSON.stringify(merge.payments || []), now(), parts[1]).run();
      return json(camelStudent((await env.DB.prepare('SELECT * FROM students WHERE id=?').bind(parts[1]).first()) as Record<string, unknown>));
    }
  }

  if (path === '/api/batches' || path.startsWith('/api/batches/')) {
    if (method === 'GET' && path === '/api/batches') { const { results } = await env.DB.prepare('SELECT * FROM batches ORDER BY created_at DESC').all(); return json(results.map(row => camelBatch(row as Record<string, unknown>))); }
    if (method === 'POST' && path === '/api/batches') { if (!await verifyToken(request, env)) return json({ message: 'Authentication required' }, 401); const d = await body(request), stamp = now(), newId = id(); await env.DB.prepare('INSERT INTO batches (id,time,days,class,created_at,updated_at) VALUES (?,?,?,?,?,?)').bind(newId,d.time,d.days,d.class||null,stamp,stamp).run(); return json(camelBatch((await env.DB.prepare('SELECT * FROM batches WHERE id=?').bind(newId).first()) as Record<string, unknown>),201); }
    const batchId = path.split('/')[3];
    if (batchId && ['PUT','DELETE'].includes(method)) { if (!await verifyToken(request, env)) return json({ message:'Authentication required'},401); if(method==='DELETE'){await env.DB.prepare('DELETE FROM batches WHERE id=?').bind(batchId).run();return json({message:'Batch deleted successfully'});} const d=await body(request); await env.DB.prepare('UPDATE batches SET time=?,days=?,class=?,updated_at=? WHERE id=?').bind(d.time,d.days,d.class||null,now(),batchId).run(); return json(camelBatch((await env.DB.prepare('SELECT * FROM batches WHERE id=?').bind(batchId).first()) as Record<string,unknown>)); }
  }

  if (path === '/api/subject-fees' || path.startsWith('/api/subject-fees/')) {
    if (method === 'GET' && path === '/api/subject-fees') { const {results}=await env.DB.prepare('SELECT * FROM subject_fees ORDER BY name').all(); return json(results.map(row=>camelFee(row as Record<string,unknown>))); }
    if (method === 'POST' && path === '/api/subject-fees') { if (!await verifyToken(request,env)) return json({message:'Authentication required'},401); const d=await body(request),stamp=now(),newId=id(); await env.DB.prepare('INSERT INTO subject_fees (id,name,classes,base_fee,created_at,updated_at) VALUES (?,?,?,?,?,?)').bind(newId,d.name,d.classes,d.baseFee,stamp,stamp).run(); return json(camelFee((await env.DB.prepare('SELECT * FROM subject_fees WHERE id=?').bind(newId).first()) as Record<string,unknown>),201); }
    const feeId=path.split('/')[3]; if(feeId&&['PUT','DELETE'].includes(method)){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);if(method==='DELETE'){await env.DB.prepare('DELETE FROM subject_fees WHERE id=?').bind(feeId).run();return json({message:'SubjectFee deleted successfully'});} const d=await body(request);await env.DB.prepare('UPDATE subject_fees SET name=?,classes=?,base_fee=?,updated_at=? WHERE id=?').bind(d.name,d.classes,d.baseFee,now(),feeId).run();return json(camelFee((await env.DB.prepare('SELECT * FROM subject_fees WHERE id=?').bind(feeId).first()) as Record<string,unknown>));}
  }

  if (path === '/api/courses' || path.startsWith('/api/courses/')) {
    if (method === 'GET' && path === '/api/courses') { const {results}=await env.DB.prepare('SELECT * FROM courses ORDER BY subject_name').all(); return json(results.map(row=>camelCourse(row as Record<string,unknown>))); }
    const courseId=path.split('/')[3];
    if (method==='GET'&&courseId){const row=await env.DB.prepare('SELECT * FROM courses WHERE id=?').bind(courseId).first();return row?json(camelCourse(row as Record<string,unknown>)):json({message:'Course not found'},404);}
    if(method==='POST'&&path==='/api/courses'){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);const d=await body(request),stamp=now(),newId=id();await env.DB.prepare('INSERT INTO courses (id,subject_name,class,description,thumbnail_url,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').bind(newId,d.subjectName,d.class,d.description||null,d.thumbnailUrl||null,stamp,stamp).run();return json(camelCourse((await env.DB.prepare('SELECT * FROM courses WHERE id=?').bind(newId).first()) as Record<string,unknown>),201);}
    if(courseId&&['PUT','DELETE'].includes(method)){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);if(method==='DELETE'){await env.DB.prepare('DELETE FROM courses WHERE id=?').bind(courseId).run();return json({message:'Course deleted successfully'});}const d=await body(request);await env.DB.prepare('UPDATE courses SET subject_name=?,class=?,description=?,thumbnail_url=?,updated_at=? WHERE id=?').bind(d.subjectName,d.class,d.description||null,d.thumbnailUrl||null,now(),courseId).run();return json(camelCourse((await env.DB.prepare('SELECT * FROM courses WHERE id=?').bind(courseId).first()) as Record<string,unknown>));}
  }

  if (path === '/api/lessons' || path.startsWith('/api/lessons')) {
    if(method==='GET'&&path===' /api/lessons'){}
    if(method==='GET'&&path===' /api/lessons/course/'){}
  }

  if (path === '/api/lessons' || path.startsWith('/api/lessons')) {
    if(method==='GET'&&path===' /api/lessons'){}
    if(method==='GET'&&path.startsWith('/api/lessons/course/')){
      const courseId=path.split('/')[4];const {results}=await env.DB.prepare('SELECT * FROM lessons WHERE course_id=? ORDER BY created_at DESC').bind(courseId).all();return json(results.map(row=>camelLesson(row as Record<string,unknown>)));
    }
    if(method==='GET'&&path==='/api/lessons'){const {results}=await env.DB.prepare('SELECT * FROM lessons ORDER BY created_at DESC').all();return json(results.map(row=>camelLesson(row as Record<string,unknown>)));}
    const lessonId=path.split('/')[3];
    if(method==='GET'&&lessonId&&path!=='/api/lessons/course/'+lessonId){const row=await env.DB.prepare('SELECT * FROM lessons WHERE id=?').bind(lessonId).first();return row?json(camelLesson(row as Record<string,unknown>)):json({message:'Lesson not found'},404);}
    if(method==='POST'&&path==='/api/lessons'){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);const d=await body(request),stamp=now(),newId=id();await env.DB.prepare('INSERT INTO lessons (id,course_id,title,description,topics,one_shots,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').bind(newId,d.courseId,d.title,d.description||null,JSON.stringify(d.topics||[]),JSON.stringify(d.oneShots||[]),stamp,stamp).run();return json(camelLesson((await env.DB.prepare('SELECT * FROM lessons WHERE id=?').bind(newId).first()) as Record<string,unknown>),201);}
    if(lessonId&&['PUT','DELETE'].includes(method)){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);if(method==='DELETE'){await env.DB.prepare('DELETE FROM lessons WHERE id=?').bind(lessonId).run();return json({message:'Lesson deleted successfully'});}const d=await body(request);await env.DB.prepare('UPDATE lessons SET course_id=?,title=?,description=?,topics=?,one_shots=?,updated_at=? WHERE id=?').bind(d.courseId,d.title,d.description||null,JSON.stringify(d.topics||[]),JSON.stringify(d.oneShots||[]),now(),lessonId).run();return json(camelLesson((await env.DB.prepare('SELECT * FROM lessons WHERE id=?').bind(lessonId).first()) as Record<string,unknown>));}
  }

  if(path === '/api/settings'){
    if(method==='GET'){let row=await env.DB.prepare('SELECT * FROM settings LIMIT 1').first();if(!row){const stamp=now(),newId=id();await env.DB.prepare('INSERT INTO settings (id,created_at,updated_at) VALUES (?,?,?)').bind(newId,stamp,stamp).run();row=await env.DB.prepare('SELECT * FROM settings LIMIT 1').first();}return json(camelSettings(row as Record<string,unknown>|null));}
    if(method==='PUT'){if(!await verifyToken(request,env))return json({message:'Authentication required'},401);let row=await env.DB.prepare('SELECT * FROM settings LIMIT 1').first();if(!row){const stamp=now(),newId=id();await env.DB.prepare('INSERT INTO settings (id,created_at,updated_at) VALUES (?,?,?)').bind(newId,stamp,stamp).run();row=await env.DB.prepare('SELECT * FROM settings LIMIT 1').first();}const d=await body(request),current=camelSettings(row as Record<string,unknown>);const merged={...current,...d,emailJsConfig:d.emailJsConfig??current.emailJsConfig};await env.DB.prepare('UPDATE settings SET bank_name=?,account_number=?,ifsc_code=?,upi_id=?,upi_number=?,upi_qr_code=?,signature_name=?,signature_designation=?,email_js_config=?,disqus_shortname=?,updated_at=? WHERE id=?').bind(merged.bankName||'',merged.accountNumber||'',merged.ifscCode||'',merged.upiId||'',merged.upiNumber||'',merged.upiQrCode||'',merged.signatureName||'',merged.signatureDesignation||'',JSON.stringify(merged.emailJsConfig||{}),merged.disqusShortname||'',now(),row.id).run();return json(camelSettings((await env.DB.prepare('SELECT * FROM settings LIMIT 1').first()) as Record<string,unknown>));}
  }

  return null as unknown as Response;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try { const response = await route(request, env); if (response) return response; return json({ message: 'Not found' }, 404); }
      catch (error) { console.error('Worker API error', error instanceof Error ? error.message : 'unknown'); return json({ message: 'Server error' }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
