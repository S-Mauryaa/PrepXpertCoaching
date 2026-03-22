const mongoose = require('mongoose');
const Lesson = require('./dist/models/Lesson').default;
console.log(Object.keys(Lesson.schema.paths));
