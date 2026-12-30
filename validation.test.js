const test = require('node:test')
const assert = require('node:assert/strict')
const validate = require('./validation')
const task = {title:'Review queues', subject:'DSA', due:'2028-02-29', done:false}
test('normalize text and ignore client-supplied ownership',()=>{
  assert.deepEqual(validate({...task,title:' Review queues ',owner:'other'}),task)
})
for(const patch of [{title:' '},{subject:''},{done:1},{due:'2027-02-29'},{due:'tomorrow'},{title:'x'.repeat(91)}]){
  test('reject '+JSON.stringify(patch).slice(0,32),()=>assert.equal(validate({...task,...patch}),null))
}
