// Qo'shimcha testlar (nomi bo'yicha tekshiriladi, takror qo'shilmaydi)
const Q = (q, o, a) => ({ q, options: o, answer: a });
module.exports = [
{ section:'reading', title:'Reading Mock 2', content:{ parts:[
 { title:'Part 1', text:'The Aral Sea was once the fourth largest lake in the world. Since the 1960s, the rivers that fed it were diverted to irrigate cotton fields. As a result, the sea shrank dramatically, fishing towns were left far from the water, and dust storms carrying salt began to affect the health of local people. Today, scientists and governments are working on projects to restore a part of the North Aral Sea, and some fish have returned.',
   questions:[
    Q('Why did the Aral Sea shrink?', ['Rainfall decreased','Its rivers were diverted for irrigation','Fish ate the plants','Ships polluted it'], 1),
    Q('What happened to the fishing towns?', ['They became larger','They moved to the coast','They ended up far from the water','They closed schools'], 2),
    Q('What do the dust storms affect?', ['Cotton prices','Local people\'s health','Train schedules','Tourism only'], 1),
    Q('What is the writer\'s attitude to the restoration projects?', ['Hopeful but cautious','Completely negative','Uninterested','Angry'], 0)]},
 { title:'Part 2', text:'Many students believe that multitasking helps them study faster. Research, however, suggests the opposite. When people switch between tasks, the brain needs time to refocus, and mistakes become more likely. Experts recommend working in short, focused sessions of about 25 minutes, followed by a five-minute break. This method, often called the Pomodoro technique, helps learners stay concentrated without becoming exhausted.',
   questions:[
    Q('What does research say about multitasking?', ['It speeds up studying','It is not as effective as students think','It is only good for adults','It improves memory'], 1),
    Q('Why do mistakes increase when switching tasks?', ['Tasks become easier','The brain needs time to refocus','Students sleep less','Teachers are strict'], 1),
    Q('How long is a recommended focused session?', ['5 minutes','10 minutes','25 minutes','60 minutes'], 2),
    Q('The word "exhausted" is closest in meaning to...', ['very tired','very happy','confused','bored'], 0)]}
]}},
{ section:'listening', title:'Listening Mock 2', content:{ parts:[
 { title:'Part 1', script:'Hello, this is Dilnoza from Green Fitness Club. You asked about our membership options. The monthly plan costs forty dollars, but the annual plan is only three hundred and sixty, which saves you one hundred and twenty dollars. Students get a fifteen percent discount if they bring a valid card. The swimming pool is open from seven in the morning until nine at night, except on Sundays.',
   questions:[
    Q('How much does the annual plan cost?', ['$40','$120','$360','$480'], 2),
    Q('How much do students save?', ['5%','15%','50%','They pay nothing'], 1),
    Q('When is the pool closed?', ['Mondays','Saturdays','Sundays','Never'], 2),
    Q('What must students bring?', ['A passport','A valid student card','A towel','A letter'], 1)]},
 { title:'Part 2', script:'Today I would like to talk about sleep. Adults need between seven and nine hours every night. Lack of sleep affects concentration and can even weaken the immune system. To sleep better, avoid screens for an hour before bed, keep your room cool and dark, and try to go to bed at the same time every day. Coffee after four in the afternoon is also a bad idea.',
   questions:[
    Q('How much sleep do adults need?', ['4-5 hours','6 hours','7-9 hours','10-12 hours'], 2),
    Q('What can lack of sleep weaken?', ['Eyesight','The immune system','Hearing','Muscles only'], 1),
    Q('What should you avoid before bed?', ['Reading','Screens','Water','Silence'], 1),
    Q('What does the speaker say about coffee?', ['Drink it at night','Avoid it after 4 pm','It helps you sleep','Drink it before bed'], 1)]}
]}},
{ section:'writing', title:'Writing Mock 2', content:{ tasks:[
 { prompt:'Part 1 (formal letter). You live near a park that is dirty and poorly lit. Write a letter (120-150 words) to the city mayor. Describe the problems and suggest what should be done.', minWords:120 },
 { prompt:'Part 2 (essay). Online education is becoming more popular than studying in a classroom. What are the advantages and disadvantages of this trend? Give your own opinion and examples (180-220 words).', minWords:180 }
]}},
{ section:'speaking', title:'Speaking Mock 2', content:{ parts:[
 { prompt:'Part 1. What do you usually do in your free time? Has it changed since you were a child?', seconds:60 },
 { prompt:'Part 2. Describe a place you would love to visit. Say where it is, what you would do there, and why it attracts you.', seconds:120 },
 { prompt:'Part 3. Some people believe young people should live independently from their parents after 18. What is your opinion? Give reasons.', seconds:120 }
]}}
];
