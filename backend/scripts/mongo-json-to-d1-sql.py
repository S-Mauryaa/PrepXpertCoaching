#!/usr/bin/env python3
import json
import pathlib
import sys


def sql(value):
    if value is None:
        return 'NULL'
    if isinstance(value, bool):
        return '1' if value else '0'
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def json_sql(value):
    return sql(json.dumps(value if value is not None else {}, separators=(',', ':')))


def id_for(doc):
    value = doc.get('_id')
    return str(value) if value is not None else doc.get('id')


source = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'migration-export')
output = source / 'd1-import.sql'
lines = ['BEGIN;']

def load(name):
    path = source / f'{name}.json'
    return json.loads(path.read_text()) if path.exists() else []

for doc in load('students'):
    values = [
        id_for(doc), doc.get('studentId'), doc.get('name'), doc.get('class'),
        json.dumps(doc.get('subjects', []), separators=(',', ':')), doc.get('monthlyFee', 0),
        doc.get('status', 'Pending'), doc.get('enrollmentStatus', 'Active'), doc.get('dueDate', '5'),
        doc.get('photoUrl'), doc.get('gender'), doc.get('dob'), doc.get('admissionDate'),
        doc.get('stream'), doc.get('mobile'), doc.get('parentName'), doc.get('parentMobile'), doc.get('address'),
        json.dumps(doc.get('subjectBatches', {}), separators=(',', ':')),
        json.dumps(doc.get('subjectStatuses', {}), separators=(',', ':')),
        json.dumps(doc.get('subjectDueDates', {}), separators=(',', ':')),
        doc.get('monthJoined'), json.dumps(doc.get('attendance', {}), separators=(',', ':')),
        json.dumps(doc.get('payments', []), separators=(',', ':')),
        doc.get('createdAt'), doc.get('updatedAt'),
    ]
    lines.append('INSERT OR IGNORE INTO students (id,student_id,name,class,subjects,monthly_fee,status,enrollment_status,due_date,photo_url,gender,dob,admission_date,stream,mobile,parent_name,parent_mobile,address,subject_batches,subject_statuses,subject_due_dates,month_joined,attendance,payments,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in values) + ');')

for doc in load('batches'):
    lines.append('INSERT OR IGNORE INTO batches (id,time,days,class,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in [id_for(doc),doc.get('time'),doc.get('days'),doc.get('class'),doc.get('createdAt'),doc.get('updatedAt')]) + ');')

for doc in load('subjectfees'):
    lines.append('INSERT OR IGNORE INTO subject_fees (id,name,classes,base_fee,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in [id_for(doc),doc.get('name'),doc.get('classes'),doc.get('baseFee'),doc.get('createdAt'),doc.get('updatedAt')]) + ');')

for doc in load('courses'):
    lines.append('INSERT OR IGNORE INTO courses (id,subject_name,class,description,thumbnail_url,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in [id_for(doc),doc.get('subjectName'),doc.get('class'),doc.get('description'),doc.get('thumbnailUrl'),doc.get('createdAt'),doc.get('updatedAt')]) + ');')

for doc in load('lessons'):
    lines.append('INSERT OR IGNORE INTO lessons (id,course_id,title,description,topics,one_shots,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in [id_for(doc),str(doc.get('courseId','')),doc.get('title'),doc.get('description'),json.dumps(doc.get('topics',[]),separators=(',',':')),json.dumps(doc.get('oneShots',[]),separators=(',',':')),doc.get('createdAt'),doc.get('updatedAt')]) + ');')

settings = load('settings')
if settings:
    doc = settings[0]
    email = doc.get('emailJsConfig', {})
    values = [id_for(doc),doc.get('bankName',''),doc.get('accountNumber',''),doc.get('ifscCode',''),doc.get('upiId',''),doc.get('upiNumber',''),doc.get('upiQrCode',''),doc.get('signatureName',''),doc.get('signatureDesignation',''),json.dumps(email,separators=(',',':')),doc.get('disqusShortname',''),doc.get('createdAt'),doc.get('updatedAt')]
    lines.append('INSERT OR IGNORE INTO settings (id,bank_name,account_number,ifsc_code,upi_id,upi_number,upi_qr_code,signature_name,signature_designation,email_js_config,disqus_shortname,created_at,updated_at) VALUES (' + ','.join(sql(v) for v in values) + ');')

lines.append('COMMIT;')
output.write_text('\n'.join(lines) + '\n')
print(output)
