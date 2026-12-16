const assert=require('node:assert/strict');
const model=require('../motor/examen-modelo.js');
const review=require('../motor/revision-modelo.js');
const root='../actividades/ssii/03-01-sistemas-operativos/';
const config=require(root+'config.json');
const sections=model.definitions(config).map(s=>({...s,questions:model.questions(require(root+s.path+'preguntas.json'),s.type)}));
const data=model.initial(sections);
data.presentationSeed='intento-1';
assert.equal(model.incomplete(sections,data).length,4);
for(const s of sections){
 const expected=s.questions.map(q=>q.pair||q.text);
 const order=model.presentation(sections,data.presentationSeed).options[s.id];
 assert.notDeepEqual(order,expected);
 assert.deepEqual(order.slice().sort(),expected.slice().sort());
 for(const q of s.questions)data.values[s.id][q.id]=q.category||q.pair;
}
const restored=model.unpack(model.pack(sections,data));
assert.deepEqual(restored.values,data.values);
assert.deepEqual(restored.presentation,model.presentation(sections,data.presentationSeed));
assert.equal(model.incomplete(sections,restored).length,0);
const solution={format:'base4-solution-v1',activity:{id:'03-01-sistemas-operativos',module:'ssii',version:'1'},sections:sections.map(s=>({id:s.id,type:s.type,questions:s.questions.map(q=>({id:q.id,answer:q.category||q.pair}))}))};
assert.equal(review.solution(solution).sections.length,4);
const [a,b]=sections;
restored.values[a.id][a.questions[0].id]=a.questions[1].pair;
assert.throws(()=>model.sanitize(sections,restored));
data.values[b.id][b.questions[0].id]='Grupo inexistente';
assert.throws(()=>model.sanitize(sections,data));
