// 日常生活: what the stories say, the words to learn from them and the steps to tick off.
// Written for this app and not checked by a teacher. routineviews.js draws the screens.
//
// panels: one comic picture each. lines: [English, Chinese]. In a line, {wake up} is a word of
// the word list below, and {socks:sock} is one that the text shows in another form.
// steps: [id, English, Chinese] of what the learner can tick off on a real day. With `true` at
// the end the step is a free choice; isChoice says so for a whole story.
// weekTitle: the heading of the Monday to Friday table; without it there is no table.
// The stories are in the order of the day, then shopping. That is also how they take turns.
const ROUTINE_STORIES = [
    {
        id: 'morning', dayName: '早上', title: 'Good morning', zh: '早上篇', weekTitle: '這一週的早上',
        panels: [
            { picture: 'morning-wake-up.webp', alt: '早上 6:40，奇異鳥在床上醒來', lines: [
                ['My {alarm clock} rings at six forty.', '我的鬧鐘在六點四十分響起。'],
                ['I {wake up}, and I {get up} quickly.', '我醒來，很快就起床。'],
                ['Then I {make my bed:make the bed}.', '然後我把床鋪好。']
            ] },
            { picture: 'morning-bathroom.webp', alt: '浴室裡，奇異鳥打開水龍頭洗手，旁邊有馬桶', lines: [
                ['First, I go to the {bathroom} and use the {toilet}.', '首先，我去浴室上廁所。'],
                ['I {turn on} the {faucet}, use some {soap} and {rinse} my {hands:hand}.', '我打開水龍頭，用一點肥皂，把手沖乾淨。']
            ] },
            { picture: 'morning-wash.webp', alt: '奇異鳥在鏡子前刷牙，旁邊有牙膏和毛巾', lines: [
                ['Then I look in the {mirror} and {brush} my {teeth} with {toothpaste}.', '然後我看著鏡子，用牙膏刷牙。'],
                ['I {wash} my {face} and dry it with a {towel}.', '我洗臉，再用毛巾擦乾。']
            ] },
            { picture: 'morning-get-dressed.webp', alt: '奇異鳥在鏡子前梳頭髮，旁邊掛著衣服', lines: [
                ['Next, I {get dressed} and {comb} my {hair}.', '接著，我穿好衣服，梳頭髮。']
            ] },
            { picture: 'morning-breakfast.webp', alt: '桌上有牛奶、muesli 和水煮蛋', lines: [
                ['Now I am {hungry}, so I sit at the {dining table} and have {breakfast}.', '現在我餓了，所以我坐在餐桌旁吃早餐。'],
                ['I put some {muesli} and {milk} in a {bowl}, and I eat it with a {spoon}.', '我在碗裡放一些 muesli 和牛奶，用湯匙吃。'],
                ['There is a {boiled egg} on my {plate}, too.', '我的盤子上還有一顆水煮蛋。'],
                ['It is {delicious}!', '真好吃！']
            ] },
            { picture: 'morning-take-bags.webp', alt: '奇異鳥戴著手錶，桌上有餐袋、書包和水壺', lines: [
                ['After breakfast, I {put on} my {watch}.', '早餐以後，我戴上手錶。'],
                ['I take my {lunch bag}, my {water bottle} and my {school bag}.', '我拿餐袋、水壺和書包。']
            ] },
            { picture: 'morning-leave-home.webp', alt: '7:10，奇異鳥穿好襪子和鞋子，站在打開的門前', lines: [
                ['At the door, I put on my {socks:sock} and {shoes:shoe}.', '在門口，我穿上襪子和鞋子。'],
                ['At ten past seven, I {say goodbye} and {leave} home.', '七點十分，我說再見，然後出門。']
            ] },
            { picture: 'morning-run.webp', alt: '奇異鳥背著書包，在人行道上小跑步', lines: [
                ['I {run} slowly on the {pavement}, but I always {stop} at the road.', '我在人行道上小跑步，可是到馬路邊一定停下來。']
            ] },
            { picture: 'morning-cross-road.webp', alt: '奇異鳥站在馬路邊，等行人號誌的紅燈變綠燈', lines: [
                ['The {traffic light} is red, so I {wait} for the {green man}.', '現在是紅燈，所以我等小綠人出現。'],
                ['I look left and right, and then I walk {carefully} across the {crossing}.', '我看左邊和右邊，然後小心地走過行人穿越道。'],
                ['Good morning, school!', '學校早安！']
            ] }
        ],
        steps: [
            ['get-up', 'I get up at six forty.', '6:40 起床'],
            ['teeth', 'I brush my teeth.', '刷牙'],
            ['face', 'I wash my face.', '洗臉'],
            ['breakfast', 'I have breakfast.', '吃早餐'],
            ['watch', 'I put on my watch.', '戴手錶'],
            ['lunch-bag', 'I take my lunch bag.', '拿餐袋'],
            ['school-bag', 'I take my school bag.', '拿書包'],
            ['socks-shoes', 'I put on my socks and shoes.', '穿襪子和鞋子'],
            ['leave', 'I leave home at ten past seven.', '7:10 出門'],
            ['road', 'I stop, wait and look. Then I walk across.', '到馬路邊停下來，等小綠人、看左右再走過去']
        ]
    },
    {
        id: 'class', dayName: '到校', title: 'Good morning, class', zh: '學校篇一：到校準備', weekTitle: '這一週到校',
        panels: [
            { picture: 'class-gate.webp', alt: '奇異鳥背著書包走進校門，向警衛打招呼', lines: [
                ['I walk through the {school gate} and say good morning to the {guard}.', '我走進校門，向警衛說早安。']
            ] },
            { picture: 'class-stairs.webp', alt: '奇異鳥走上樓梯，教室在上面', lines: [
                ['I go up the {stairs} to my {classroom} and open the door.', '我走上樓梯到教室，打開門。'],
                ['First, I find my {seat}.', '首先，我找到我的座位。']
            ] },
            { picture: 'class-hook.webp', alt: '書包在椅子後面，餐袋掛在掛鉤上', lines: [
                ['I {put away} my {backpack} and {lunch bag}.', '我放好書包和餐袋。'],
                ['My backpack goes behind my chair, and my lunch bag goes on the {hook}.', '書包放在椅子後面，餐袋掛在掛鉤上。']
            ] },
            { picture: 'class-homework.webp', alt: '奇異鳥把聯絡簿和作業放在老師桌上', lines: [
                ['Next, I {take out} my {communication book} and put it on my teacher’s desk.', '接著，我拿出聯絡簿，放在老師桌上。'],
                ['Then I {turn in} my {homework}.', '然後我交作業。'],
                ['Is my name on it? Yes, it is!', '上面有我的名字嗎？有！']
            ] },
            { picture: 'class-friend.webp', alt: '兩隻奇異鳥在教室裡聊天', lines: [
                ['My friend comes in and says, “Hi! Is your homework ready?”', '我的朋友走進來說：「嗨！你的作業好了嗎？」'],
                ['“Yes, it is on the teacher’s desk,” I say.', '我說：「好了，在老師桌上。」']
            ] },
            { picture: 'class-board.webp', alt: '奇異鳥坐在座位上看黑板，桌上有鉛筆盒和書', lines: [
                ['I sit down and take out my {pencil case} and a book.', '我坐下，拿出鉛筆盒和一本書。'],
                ['I look at the {board}. Our first {lesson} is English today.', '我看黑板。今天第一節課是英文。']
            ] },
            { picture: 'class-window.webp', alt: '奇異鳥打開窗戶，牆上的鐘在響', lines: [
                ['I open the {window} because the classroom is hot.', '教室很熱，所以我打開窗戶。'],
                ['Then the {bell} rings, and everyone sits down.', '然後鐘聲響了，大家都坐下。']
            ] },
            { picture: 'class-teacher.webp', alt: '老師站在黑板前，學生說早安', lines: [
                ['Our {teacher} comes in and smiles. “Good morning, everyone!”', '老師走進來，微笑說：「大家早安！」'],
                ['“Good morning, teacher!” we say. Now I am {ready} to learn.', '我們說：「老師早安！」現在我準備好要學習了。']
            ] }
        ],
        steps: [
            ['seat', 'I find my seat.', '找到座位'],
            ['bags', 'I put away my backpack and lunch bag.', '放好書包和餐袋'],
            ['book', 'I take out my communication book.', '拿出聯絡簿'],
            ['homework', 'I turn in my homework.', '交作業']
        ]
    },
    {
        id: 'football', title: 'Football time', zh: '學校篇二：足球場', weekTitle: '這一週的足球', isChoice: true,
        panels: [
            { picture: 'football-run.webp', alt: '奇異鳥和同學跑向綠色的足球場', lines: [
                ['The bell rings. It is {break time}!', '鐘聲響了，下課了！'],
                ['My classmates and I run to the {football pitch}.', '我和同學跑去足球場。'],
                ['The {grass} is green, and the sky is blue.', '草地是綠色的，天空是藍色的。']
            ] },
            { picture: 'football-teams.webp', alt: '黃隊和紅隊面對面站好', lines: [
                ['Today we have a {football match}. First, we {split into teams}.', '今天我們有一場足球比賽。首先，我們分隊。'],
                ['My {team} wears yellow, and the other team wears red.', '我的隊穿黃色，另一隊穿紅色。']
            ] },
            { picture: 'football-goalkeeper.webp', alt: 'Leo 戴著手套站在球門前', lines: [
                ['My friend Leo wants to play {goalkeeper} for the red team.', '我的朋友 Leo 想當紅隊的守門員。'],
                ['He puts on his {gloves:glove} and stands in front of the {net}.', '他戴上手套，站在球門網前面。']
            ] },
            { picture: 'football-dribble.webp', alt: '奇異鳥帶球，從兩個紅隊球員中間過去', lines: [
                ['I get the ball and {dribble} past two {defenders:defender}.', '我拿到球，帶球過了兩個防守球員。'],
                ['Then I do a {fake turn}. I look left, but I go right!', '然後我做假動作轉身。我看左邊，可是往右邊走！']
            ] },
            { picture: 'football-miss.webp', alt: '球飛過球門上面', lines: [
                ['I {shoot}, but the ball goes over the goal. Oh no!', '我射門，可是球飛過球門上面。喔不！'],
                ['That’s OK. Everyone can {miss a shot}.', '沒關係，每個人都可能射門沒進。']
            ] },
            { picture: 'football-top-corner.webp', alt: '奇異鳥把球踢向球門上角', lines: [
                ['My friend {passes:pass} the ball to me again.', '我的朋友再把球傳給我。'],
                ['This time, I {kick} it into the {top corner}.', '這一次，我把球踢進球門上角。']
            ] },
            { picture: 'football-goal.webp', alt: '球進了球門，奇異鳥和隊友跳起來', lines: [
                ['Leo jumps, but he can’t reach it. I {score a goal}!', 'Leo 跳起來，可是碰不到球。我進球得分了！'],
                ['My team shouts and jumps.', '我的隊友又叫又跳。']
            ] },
            { picture: 'football-shake-hands.webp', alt: '兩隊球員握手，記分板寫著 1 比 0', lines: [
                ['The score is one–nil, and we are the {winners:winner}!', '比數是一比零，我們贏了！'],
                ['After the match, we {shake hands} and drink some water.', '比賽後，我們握手，喝一點水。']
            ] }
        ],
        steps: [
            ['play', 'I play football with my classmates.', '和同學踢足球'],
            ['hands', 'I say “Well done!” to the other team.', '對另一隊說「踢得好！」'],
            ['water', 'I drink some water.', '喝水']
        ]
    },
    {
        id: 'laps', title: 'Three laps', zh: '學校篇三：操場跑步', weekTitle: '這一週的跑步', isChoice: true,
        panels: [
            { picture: 'laps-track.webp', alt: '奇異鳥和朋友走向紅色的跑道', lines: [
                ['Some days, I don’t play football at break time.', '有些日子，我下課不踢足球。'],
                ['I go to the {running track} with my friend.', '我和朋友去跑道。']
            ] },
            { picture: 'laps-shoelaces.webp', alt: '運動鞋的特寫，鞋帶綁好了', lines: [
                ['We wear our {trainers} and tie our {shoelaces:shoelace}.', '我們穿運動鞋，綁好鞋帶。']
            ] },
            { picture: 'laps-warm-up.webp', alt: '兩隻奇異鳥舉起翅膀熱身', lines: [
                ['First, we {warm up}.', '首先，我們熱身。'],
                ['We {stretch} our arms and legs and {jump} ten times.', '我們伸展手和腳，跳十下。']
            ] },
            { picture: 'laps-start.webp', alt: '兩隻奇異鳥站在起跑線上', lines: [
                ['Today we want to run three {laps:lap} around the track.', '今天我們想繞跑道跑三圈。'],
                ['We stand at the {starting line}. “Ready, steady, go!”', '我們站在起跑線上。「預備，開始！」']
            ] },
            { picture: 'laps-run.webp', alt: '奇異鳥慢慢跑，操場旁邊有樹', lines: [
                ['The first lap is easy. I run slowly and look at the trees in the {playground}.', '第一圈很輕鬆。我慢慢跑，看操場上的樹。'],
                ['On the second lap, I feel hot, and my {heart} beats fast.', '第二圈，我覺得熱，心跳得很快。']
            ] },
            { picture: 'laps-tired.webp', alt: '奇異鳥流汗，朋友在旁邊加油', lines: [
                ['On the last lap, my legs are {tired}, but I {keep going}.', '最後一圈，我的腳很累，可是我繼續跑。'],
                ['“You can do it!” my friend shouts.', '我的朋友大喊：「你做得到！」']
            ] },
            { picture: 'laps-finish.webp', alt: '奇異鳥跑過終點線', lines: [
                ['I can see the {finish line}. One more corner, and then we stop. Three laps!', '我看到終點線了。再轉一個彎，我們就停下來。三圈！']
            ] },
            { picture: 'laps-bench.webp', alt: '奇異鳥坐在長椅上喝水', lines: [
                ['We walk for a minute and {breathe} slowly.', '我們走一分鐘，慢慢呼吸。'],
                ['I dry my face with a small towel, drink some water and sit on a {bench}.', '我用小毛巾擦臉，喝一點水，坐在長椅上。'],
                ['Running helps me {build strength}. Next time, I want to run a little faster.', '跑步幫我增強力量。下一次，我想跑快一點。']
            ] }
        ],
        steps: [
            ['warm-up', 'I warm up first.', '先熱身'],
            ['laps', 'I run three laps.', '跑三圈'],
            ['water', 'I drink some water and rest.', '喝水、休息']
        ]
    },
    {
        id: 'clean', title: 'Clean and read', zh: '學校篇四：打掃和圖書館', weekTitle: '這一週的打掃和圖書館',
        panels: [
            { picture: 'clean-sweep.webp', alt: '奇異鳥掃地，朋友拿著畚箕', lines: [
                ['It is {cleaning time}. My {classmates:classmate} and I clean the classroom together.', '打掃時間到了。我和同學一起打掃教室。'],
                ['I take a {broom} and {sweep} the {floor}. My friend holds the {dustpan}.', '我拿掃把掃地，我的朋友拿著畚箕。']
            ] },
            { picture: 'clean-wipe.webp', alt: '一位同學用抹布擦桌子，一位擦黑板', lines: [
                ['Two classmates wet a {cloth} and {wipe} the desks, and another friend cleans the board.', '兩個同學把抹布弄濕，擦桌子，另一個朋友擦黑板。']
            ] },
            { picture: 'clean-bin.webp', alt: '奇異鳥把垃圾丟進垃圾桶', lines: [
                ['We put the {rubbish} in the {bin}.', '我們把垃圾丟進垃圾桶。']
            ] },
            { picture: 'clean-chairs.webp', alt: '椅子都靠上桌子，教室很整齊', lines: [
                ['Last, we {push} the {chairs:chair} against the desks.', '最後，我們把椅子靠上桌子。'],
                ['Now our classroom is clean and {tidy}.', '現在教室又乾淨又整齊。']
            ] },
            { picture: 'clean-library.webp', alt: '奇異鳥在圖書館裡，翅膀放在嘴巴前面表示安靜', lines: [
                ['After that, I go to the {school library}.', '打掃完，我去學校圖書館。'],
                ['We read {quietly} in the school library, so I don’t talk.', '我們在學校圖書館安靜閱讀，所以我不說話。']
            ] },
            { picture: 'clean-shelves.webp', alt: '奇異鳥在書架上找書', lines: [
                ['There are many {bookshelves:bookshelf}.', '那裡有很多書架。'],
                ['I {look for} books about animals and find two good ones on the top {shelf}.', '我找關於動物的書，在最上面一層找到兩本好書。']
            ] },
            { picture: 'clean-page.webp', alt: '奇異鳥坐在桌子前讀一本動物的書', lines: [
                ['I sit down at a table and look at the {cover}. Then I read the first {page}.', '我坐在桌子前看封面，然後讀第一頁。'],
                ['I want to know more, so I {borrow} them to take home.', '我想知道更多，所以我借書回家。']
            ] },
            { picture: 'clean-card.webp', alt: '奇異鳥把借書證拿給圖書館員', lines: [
                ['I give the {librarian} my {library card}.', '我把借書證拿給圖書館員。'],
                ['“Please bring them back next week,” says the librarian.', '圖書館員說：「請下星期把書拿回來。」'],
                ['I put the books in my bag. I can’t wait to read them!', '我把書放進書包。我等不及要讀了！']
            ] }
        ],
        steps: [
            ['sweep', 'I help to sweep the floor.', '幫忙掃地'],
            ['desks', 'I help to wipe the desks.', '幫忙擦桌子'],
            ['chairs', 'I push my chair against the desk.', '把椅子靠上桌子'],
            ['library', 'I read or borrow a book at the library.', '去圖書館讀書或借書', true]
        ]
    },
    {
        id: 'pack', dayName: '放學', title: 'Time to go home', zh: '學校篇五：放學收拾', weekTitle: '這一週放學前',
        panels: [
            { picture: 'pack-desk.webp', alt: '奇異鳥整理書桌，桌上有很多東西', lines: [
                ['School is over! Before I go home, I {tidy} my desk and {check} my things one by one.', '放學了！回家以前，我整理書桌，一樣一樣檢查我的東西。']
            ] },
            { picture: 'pack-books.webp', alt: '課本、作業本和聯絡簿放在書包旁邊', lines: [
                ['My {textbooks:textbook}? Yes.', '課本呢？有。'],
                ['My {workbooks:workbook}? Yes, we have maths homework today.', '作業本呢？有，今天有數學作業。'],
                ['My {communication book}? It is in my {backpack}, too.', '聯絡簿呢？也在書包裡。']
            ] },
            { picture: 'pack-pencil-case.webp', alt: '鉛筆盒掉在地上，奇異鳥要撿起來', lines: [
                ['My {pencil case}? It is on the floor, so I {pick it up:pick up}.', '鉛筆盒呢？在地上，所以我把它撿起來。']
            ] },
            { picture: 'pack-watch.webp', alt: '桌上有手錶、餐袋和空水壺', lines: [
                ['My {watch}? It is on my desk, so I put it on.', '手錶呢？在書桌上，所以我把它戴上。'],
                ['My {lunch bag}? Yes, my bowl and spoon are inside.', '餐袋呢？有，碗和湯匙都在裡面。'],
                ['My {water bottle} is {empty}, but I take it home, too.', '水壺空了，可是我也帶回家。']
            ] },
            { picture: 'pack-cap.webp', alt: '鴨舌帽在椅子下面', lines: [
                ['But where is my {cap}? I look under my chair. There it is!', '可是我的鴨舌帽在哪裡？我看椅子下面。找到了！'],
                ['It is my favourite {hat}.', '那是我最喜歡的帽子。']
            ] },
            { picture: 'pack-drawer.webp', alt: '奇異鳥背著書包，看空空的抽屜', lines: [
                ['I look inside my {drawer} again. It is empty, so I have everything.', '我再看一次抽屜裡面。是空的，所以東西都拿了。'],
                ['I close the {zip} and put my backpack on my back. It is {heavy}!', '我拉上拉鍊，背上書包。好重！']
            ] },
            { picture: 'pack-goodbye.webp', alt: '教室的燈關了，奇異鳥向老師和朋友揮手', lines: [
                ['I push my chair under the desk and {turn off} the lights.', '我把椅子靠到桌子下面，關燈。'],
                ['I {say goodbye} to my teacher and {wave} to my friends.', '我向老師說再見，向朋友揮手。']
            ] },
            { picture: 'pack-line-up.webp', alt: '奇異鳥們在校門口排隊', lines: [
                ['We {line up} at the {school gate}. Let’s go home!', '我們在校門口排隊。回家吧！']
            ] }
        ],
        steps: [
            ['textbooks', 'I pack my textbooks.', '課本'],
            ['workbooks', 'I pack my workbooks.', '作業本'],
            ['book', 'I pack my communication book.', '聯絡簿'],
            ['cap', 'I take my cap.', '帽子'],
            ['watch', 'I put on my watch.', '手錶'],
            ['lunch-bag', 'I take my lunch bag.', '餐袋']
        ]
    },
    {
        id: 'home', dayName: '回家', title: 'I am home', zh: '晚上篇一：回到家', weekTitle: '這一週回到家',
        panels: [
            { picture: 'home-door.webp', alt: '傍晚，奇異鳥背著書包打開家裡的大門', lines: [
                ['I am home! I open the {front door} and say, “Hello, I’m back!”', '我到家了！我打開大門說：「我回來了！」']
            ] },
            { picture: 'home-shoes.webp', alt: '奇異鳥穿著拖鞋，鞋子放在鞋架上', lines: [
                ['I {take off} my shoes and put them on the {shoe rack}.', '我脫掉鞋子，放到鞋架上。'],
                ['Then I put on my {slippers}.', '然後我穿上拖鞋。']
            ] },
            { picture: 'home-study.webp', alt: '書房裡，書包放在書桌旁邊，奇異鳥從餐袋拿出碗', lines: [
                ['I go to the {study} and put my school bag next to my desk.', '我到書房，把書包放在書桌旁邊。'],
                ['I take my {bowl} and {spoon} out of my lunch bag.', '我從餐袋裡拿出碗和湯匙。']
            ] },
            { picture: 'home-kitchen.webp', alt: '廚房裡，奇異鳥用海綿洗碗', lines: [
                ['In the {kitchen}, I turn on the {faucet}.', '在廚房，我打開水龍頭。'],
                ['I wash them with a {sponge} and some {washing-up liquid}.', '我用海綿和洗碗精洗碗和湯匙。']
            ] },
            { picture: 'home-dish-rack.webp', alt: '碗和湯匙放在碗盤架上晾乾', lines: [
                ['Then I {rinse} them and put them on the {dish rack} to {dry}.', '然後我把它們沖乾淨，放在碗盤架上晾乾。']
            ] },
            { picture: 'home-shower.webp', alt: '奇異鳥在淋浴，頭上有泡泡', lines: [
                ['Next, I get my {towel} and my {pyjamas} and go to the {bathroom}.', '接著，我拿毛巾和睡衣，去浴室。'],
                ['I have a warm {shower}.', '我沖個溫水澡。'],
                ['I wash my hair with {shampoo} and my {body} with {soap}.', '我用洗髮精洗頭髮，用肥皂洗身體。']
            ] },
            { picture: 'home-hairdryer.webp', alt: '奇異鳥穿著睡衣，用吹風機吹頭髮', lines: [
                ['After my shower, I dry my hair with the towel and put on my {clean} pyjamas.', '洗完澡，我用毛巾擦頭髮，穿上乾淨的睡衣。'],
                ['Then I use the {hairdryer}.', '然後我用吹風機。']
            ] },
            { picture: 'home-inside-out.webp', alt: '奇異鳥把翻面的衣服和襪子翻回正面', lines: [
                ['My {dirty} {clothes} and socks are {inside out}, so I turn them the right way.', '我的髒衣服和襪子裡外翻反了，所以我把它們翻正。']
            ] },
            { picture: 'home-basket.webp', alt: '奇異鳥把衣服放進洗衣籃', lines: [
                ['Last, I put them in the {laundry basket}.', '最後，我把它們放進洗衣籃。'],
                ['Well done!', '做得好！']
            ] }
        ],
        steps: [
            ['shoes', 'I put my shoes on the shoe rack.', '脫鞋子，放好'],
            ['bag', 'I put my school bag in the study.', '書包放書房'],
            ['bowl', 'I wash my bowl and spoon.', '洗碗和湯匙，放碗盤架晾乾'],
            ['shower', 'I have a shower.', '洗澡'],
            ['hair', 'I dry my hair.', '擦乾、吹乾頭髮'],
            ['clothes', 'I turn my clothes and socks the right way.', '把衣服和襪子翻正'],
            ['basket', 'I put them in the laundry basket.', '放進洗衣籃']
        ]
    },
    {
        id: 'bed', dayName: '睡前', title: 'Ready for bed', zh: '晚上篇二：睡覺前', weekTitle: '這一週睡覺前',
        panels: [
            { picture: 'bed-lamp.webp', alt: '奇異鳥坐在書桌前，檯燈亮著', lines: [
                ['After dinner, I sit at my desk and turn on the {lamp}.', '晚餐後，我坐在書桌前，打開檯燈。'],
                ['I take out my {communication book} and my {homework}.', '我拿出聯絡簿和作業。']
            ] },
            { picture: 'bed-sign.webp', alt: '大奇異鳥拿筆在聯絡簿上簽名', lines: [
                ['Dad reads the communication book and {signs:sign} it with a {pen}.', '爸爸看聯絡簿，用筆簽名。']
            ] },
            { picture: 'bed-timetable.webp', alt: '奇異鳥看著牆上的課表', lines: [
                ['Then I look at my {timetable}.', '然後我看課表。'],
                ['Tomorrow we have English, {maths} and {music}.', '明天有英文、數學和音樂。']
            ] },
            { picture: 'bed-pack.webp', alt: '奇異鳥把課本放進書包', lines: [
                ['I put those {textbooks:textbook} and my {notebook} in my school bag.', '我把這些課本和筆記本放進書包。']
            ] },
            { picture: 'bed-pencil-case.webp', alt: '打開的鉛筆盒，裡面有鉛筆、橡皮擦、尺、圓規和三角板', lines: [
                ['I open my {pencil case}, too.', '我也打開鉛筆盒。'],
                ['Is there a pencil, a {rubber}, a {ruler}, a {compass} and a {set square}? Yes, everything is there!', '有鉛筆、橡皮擦、尺、圓規和三角板嗎？有，都在！'],
                ['I close the {zip}. Now my bag is ready for the morning.', '我拉上拉鍊。現在書包準備好了，早上可以用。']
            ] },
            { picture: 'bed-brush.webp', alt: '晚上，奇異鳥在鏡子前刷牙', lines: [
                ['Next, I go to the bathroom.', '接著，我去浴室。'],
                ['I look in the {mirror}, {brush} my {teeth} and wash my face.', '我看著鏡子刷牙，然後洗臉。']
            ] },
            { picture: 'bed-alarm.webp', alt: '奇異鳥在臥室裡設定鬧鐘', lines: [
                ['In my {bedroom}, I put my watch on the desk and set my {alarm clock} for six forty.', '在臥室裡，我把手錶放在書桌上，把鬧鐘設在六點四十分。']
            ] },
            { picture: 'bed-hug.webp', alt: '奇異鳥和爸爸在臥室裡抱抱', lines: [
                ['Dad comes into my room, and I give him a big {hug}.', '爸爸走進我的房間，我給他一個大大的擁抱。'],
                ['“Good night, Dad!” I say.', '我說：「爸爸晚安！」']
            ] },
            { picture: 'bed-pillow.webp', alt: '奇異鳥躺在床上，蓋著毯子', lines: [
                ['I get into bed and put my head on my soft {pillow}.', '我上床，把頭放在軟軟的枕頭上。'],
                ['My {blanket} is warm.', '我的毯子很溫暖。']
            ] },
            { picture: 'bed-night.webp', alt: '關燈以後，奇異鳥閉上眼睛睡覺，窗外有月亮', lines: [
                ['I {turn off} the lamp and {close} my eyes.', '我關掉檯燈，閉上眼睛。'],
                ['I am {tired}, but I am happy.', '我很累，可是很開心。'],
                ['Good night! Sweet dreams!', '晚安！祝你有個好夢！']
            ] }
        ],
        steps: [
            ['sign', 'Dad signs my communication book.', '聯絡簿簽名'],
            ['timetable', 'I look at my timetable and pack my bag.', '對照課表整理書包'],
            ['pencil-case', 'I check my pencil case.', '檢查鉛筆盒'],
            ['teeth', 'I brush my teeth.', '刷牙'],
            ['face', 'I wash my face.', '洗臉'],
            ['hug', 'I give Dad a hug.', '和爸爸抱抱'],
            ['bed', 'I go to bed.', '上床睡覺']
        ]
    },
    {
        id: 'shop-date', title: 'Check the date', zh: '購物篇一：看有效日期', isChoice: true,
        panels: [
            { picture: 'shop-stores.webp', alt: '奇異鳥和爸爸走在街上，前面有三家便利商店', lines: [
                ['Dad and I need some food for tomorrow. There are many {convenience stores:convenience store} near our home.', '爸爸和我需要買明天的食物。我們家附近有很多便利商店。'],
                ['We can go to 7-ELEVEN, Hi-Life or FamilyMart.', '我們可以去 7-ELEVEN、萊爾富或全家。']
            ] },
            { picture: 'shop-basket.webp', alt: '奇異鳥拿著籃子，看購物清單', lines: [
                ['Today we go to FamilyMart. The door opens, and I take a {basket}.', '今天我們去全家。門打開了，我拿一個籃子。'],
                ['I look at our {shopping list}.', '我看我們的購物清單。']
            ] },
            { picture: 'shop-fridge.webp', alt: '奇異鳥打開冰箱，裡面有牛奶', lines: [
                ['First, we need {milk}. I open the {fridge} and feel the cold air.', '首先，我們需要牛奶。我打開冰箱，感覺到冷空氣。'],
                ['There are two {bottles:bottle} of milk, so I check the {expiry date} on each bottle.', '有兩瓶牛奶，所以我檢查每一瓶的有效日期。']
            ] },
            { picture: 'shop-dates.webp', alt: '兩瓶牛奶，一瓶寫 3 月 5 日，一瓶寫 3 月 10 日，牆上的日曆是 3 月 3 日', lines: [
                ['Today is the third of March.', '今天是三月三日。'],
                ['One bottle says the fifth of March, and the other bottle says the tenth of March.', '一瓶寫三月五日，另一瓶寫三月十日。'],
                ['I {choose} the tenth, because the milk {stays good:stay good} for longer.', '我選十日的，因為那瓶牛奶可以放比較久。']
            ] },
            { picture: 'shop-soya-milk.webp', alt: '奇異鳥拿著豆漿和優酪乳', lines: [
                ['Next, I get some {soya milk} and some {drinking yoghurt}. I {check} those dates, too.', '接著，我拿了豆漿和優酪乳。我也檢查它們的日期。']
            ] },
            { picture: 'shop-past-date.webp', alt: '爸爸指著一瓶過期的飲料', lines: [
                ['“Look at this one,” says Dad. “The date is past, so we don’t {buy} it.', '爸爸說：「你看這一瓶。日期過了，所以我們不買。'],
                ['Let’s tell the {shop assistant}.”', '我們去告訴店員。」']
            ] },
            { picture: 'shop-close-fridge.webp', alt: '奇異鳥把冰箱門關好，籃子裡有牛奶、豆漿和優酪乳', lines: [
                ['I put the {fresh} food in my basket and {close} the fridge door.', '我把新鮮的食物放進籃子，關上冰箱門。'],
                ['Now we are ready to {pay}.', '現在我們準備好要付錢了。']
            ] }
        ],
        steps: [
            ['list', 'I look at the shopping list.', '看購物清單'],
            ['date', 'I check the expiry date.', '看有效日期'],
            ['fridge', 'I close the fridge door.', '關好冰箱門']
        ]
    },
    {
        id: 'shop-pay', title: 'How much is it?', zh: '購物篇二：算錢和付錢', isChoice: true,
        panels: [
            { picture: 'shop-queue.webp', alt: '奇異鳥在櫃檯前排隊', lines: [
                ['We are in 7-ELEVEN, and we wait in the {queue}.', '我們在 7-ELEVEN，正在排隊。'],
                ['I put the milk and the soya milk on the {counter}.', '我把牛奶和豆漿放在櫃檯上。']
            ] },
            { picture: 'shop-scan.webp', alt: '店員掃描牛奶的條碼', lines: [
                ['The shop assistant {scans:scan} them. Beep! Beep!', '店員掃描條碼。嗶！嗶！'],
                ['The milk is forty dollars, and the soya milk is twenty-five dollars.', '牛奶四十元，豆漿二十五元。']
            ] },
            { picture: 'shop-add.webp', alt: '算式：40 加 25 等於 65', lines: [
                ['How much is it? I {add} the {prices:price}. It is sixty-five dollars.', '多少錢？我把價錢加起來，一共六十五元。']
            ] },
            { picture: 'shop-ways-to-pay.webp', alt: '四種付錢的方法：現金、感應卡、信用卡和手機', lines: [
                ['There are many ways to pay. Some people pay in {cash}. Some people {tap} an EasyCard.', '付錢的方法很多。有些人付現金，有些人用悠遊卡感應。'],
                ['Dad sometimes pays with a {credit card} or his phone.', '爸爸有時候用信用卡或手機付錢。']
            ] },
            { picture: 'shop-pocket.webp', alt: '奇異鳥從長褲口袋拿出小錢包', lines: [
                ['Today I pay in cash. My {purse} is in my {trouser pocket}, so I open the {zip} and take it out.', '今天我付現金。我的錢包在長褲口袋裡，所以我拉開拉鍊，把它拿出來。']
            ] },
            { picture: 'shop-note.webp', alt: '奇異鳥把一百元紙鈔交給店員', lines: [
                ['I give the shop assistant a one hundred dollar {note}.', '我給店員一張一百元紙鈔。'],
                ['She gives me a {receipt} and my {change}.', '她給我發票和找的錢。']
            ] },
            { picture: 'shop-coins.webp', alt: '三個十元和一個五元硬幣，一共 35 元', lines: [
                ['I {count} the {coins:coin}. Three tens and one five make thirty-five dollars. That is right!', '我數硬幣。三個十元和一個五元是三十五元。對了！']
            ] },
            { picture: 'shop-close-zip.webp', alt: '錢包放回口袋，拉鍊拉好', lines: [
                ['I put the coins in my purse, {put it back:put back} in my {pocket} and close the zip.', '我把硬幣放進錢包，把錢包放回口袋，再拉上拉鍊。']
            ] },
            { picture: 'shop-own-bag.webp', alt: '奇異鳥把東西放進自己的購物袋', lines: [
                ['We don’t need a {plastic bag}. I put everything in my own {shopping bag}.', '我們不需要塑膠袋。我把東西都放進自己的購物袋。'],
                ['Thank you! Goodbye!', '謝謝！再見！']
            ] }
        ],
        steps: [
            ['add', 'I add the prices.', '把價錢加起來'],
            ['change', 'I count my change.', '數找回來的錢'],
            ['purse', 'I put my purse back and close the zip.', '錢包收好，拉上拉鍊'],
            ['bag', 'I use my own shopping bag.', '用自己的購物袋']
        ]
    },
    {
        id: 'shop-food', title: 'Hot and cold', zh: '購物篇三：熱食和冰淇淋', isChoice: true,
        panels: [
            { picture: 'shop-smell.webp', alt: '奇異鳥背著游泳袋，和爸爸走進店裡，茶葉蛋的鍋子冒著熱氣', lines: [
                ['After my swimming lesson, I am {hungry}. Dad and I go to Hi-Life.', '游泳課後，我肚子餓了。爸爸和我去萊爾富。'],
                ['Something {smells:smell} good! The {tea eggs:tea egg} are in a big, warm {pot}.', '有東西好香！茶葉蛋在一個溫熱的大鍋子裡。']
            ] },
            { picture: 'shop-tongs.webp', alt: '奇異鳥用夾子夾起一顆茶葉蛋', lines: [
                ['I {pick up} one egg with the {tongs} and put it in a small bag.', '我用夾子夾起一顆蛋，放進小袋子。'],
                ['Be {careful}! It is hot.', '小心！很燙。']
            ] },
            { picture: 'shop-meal.webp', alt: '爸爸拿著雞肉飯的微波食品', lines: [
                ['Dad chooses a {microwave meal} from the fridge. It is chicken with rice.', '爸爸從冰箱選了一份微波食品，是雞肉飯。'],
                ['He checks the {expiry date} and takes it to the counter.', '他檢查有效日期，再拿到櫃檯。']
            ] },
            { picture: 'shop-microwave.webp', alt: '店員把餐盒放進微波爐', lines: [
                ['“Can you {heat it up:heat up}, please?” he asks.', '他問：「可以請你幫我加熱嗎？」'],
                ['The shop assistant puts it in the {microwave}. We {wait} for two minutes.', '店員把它放進微波爐。我們等兩分鐘。']
            ] },
            { picture: 'shop-freezer.webp', alt: '奇異鳥從冷凍櫃拿出草莓冰淇淋', lines: [
                ['I want an {ice cream}, so I open the {freezer}.', '我想吃冰淇淋，所以我打開冷凍櫃。'],
                ['I choose {strawberry} and close the freezer quickly to keep the cold air in.', '我選草莓口味，很快關上冷凍櫃，不讓冷空氣跑出來。']
            ] },
            { picture: 'shop-steam.webp', alt: '爸爸慢慢打開餐盒的蓋子，蒸氣冒出來', lines: [
                ['We pay and find a table.', '我們付錢，找到一張桌子。'],
                ['Dad opens the {lid} slowly, because the {steam} is very hot.', '爸爸慢慢打開蓋子，因為蒸氣很燙。']
            ] },
            { picture: 'shop-peel.webp', alt: '奇異鳥剝茶葉蛋的殼，旁邊有冰淇淋', lines: [
                ['I {peel} my tea egg and eat it. Then I eat my ice cream before it {melts:melt}.', '我剝茶葉蛋來吃。然後在冰淇淋融化以前吃完它。']
            ] },
            { picture: 'shop-recycle.webp', alt: '奇異鳥把空盒子放進回收桶', lines: [
                ['We {wipe} the table, {recycle} the boxes and {throw away} the {rubbish}.', '我們擦桌子，把盒子回收，再把垃圾丟掉。'],
                ['I am {full}! Let’s go home.', '我吃飽了！回家吧。']
            ] }
        ],
        steps: [
            ['hot', 'I am careful with hot food.', '拿熱食時小心燙'],
            ['wipe', 'I wipe the table.', '擦桌子'],
            ['recycle', 'I recycle the boxes.', '把盒子回收']
        ]
    }
];

// zh and syllables are shown for every word. `not` are the wrong choices when the word is a gap:
// picked by hand, so that none of them fits the sentence too.
// Words that are not in vocab.json have a meaning and a picture of their own here.
// sense: replaces the meaning of vocab.json on the story pages, where the word is used in another way.
// isEveryday: not in the Cambridge word list either. note: shown under the meaning.
const ROUTINE_WORDS = {
    'alarm clock': { isEveryday: true, zh: '鬧鐘', syllables: 'a·larm clock', not: ['boiled egg', 'towel'], meaning: 'a clock that makes a noise to wake you up', emoji: '⏰' },
    'wake up': { zh: '醒來', not: ['brush', 'put on'], meaning: 'to stop sleeping', emoji: '🥱' },
    'get up': { zh: '起床', not: ['brush', 'put on'], meaning: 'to leave your bed', emoji: '🛏️' },
    'make the bed': { zh: '鋪床、整理床鋪', not: ['put on', 'comb'], meaning: 'to make your bed tidy after you sleep', emoji: '🛏️', picture: 'make-the-bed.svg' },
    bathroom: { zh: '浴室', syllables: 'bath·room', not: ['boiled egg', 'spoon'] },
    toilet: { isEveryday: true, zh: '馬桶、廁所', syllables: 'toi·let', not: ['breakfast', 'muesli'], meaning: 'You sit on this in the bathroom.', emoji: '🚽' },
    'turn on': { zh: '打開（水、電燈）', not: ['comb', 'put on'], sense: { meaning: 'to make water or a light start', emoji: '🚰' } },
    faucet: { isEveryday: true, zh: '水龍頭', syllables: 'fau·cet', note: 'faucet 是美式英文，英式英文叫 tap', not: ['breakfast', 'towel'], meaning: 'You turn this on to get water.', emoji: '🚰' },
    soap: { zh: '肥皂', not: ['crossing', 'shoe'] },
    rinse: { isEveryday: true, zh: '沖洗', not: ['wait', 'stop'], meaning: 'to wash something with clean water and no soap', emoji: '💧' },
    hand: { zh: '手', not: ['breakfast', 'milk'] },
    mirror: { zh: '鏡子', syllables: 'mir·ror', not: ['breakfast', 'teeth'] },
    brush: { zh: '刷', not: ['stop', 'leave'], sense: { meaning: 'to clean something with a brush', emoji: '🪥' } },
    teeth: { zh: '牙齒（tooth 的複數）', not: ['milk', 'breakfast'], meaning: 'more than one tooth', emoji: '🦷' },
    toothpaste: { zh: '牙膏', syllables: 'tooth·paste', not: ['breakfast', 'shoes'], meaning: 'You put this on your toothbrush to clean your teeth.', emoji: '🪥', picture: 'toothpaste.svg' },
    wash: { zh: '洗', not: ['leave', 'wait'] },
    face: { zh: '臉', not: ['breakfast', 'crossing'] },
    towel: { zh: '毛巾', syllables: 'tow·el', not: ['breakfast', 'pavement'] },
    'get dressed': { zh: '穿好衣服', not: ['put on', 'pavement'], meaning: 'to put on your clothes', emoji: '👕' },
    comb: { zh: '梳（頭髮）', not: ['leave', 'wait'], sense: { meaning: 'to make your hair tidy with a comb', emoji: '🧑‍🦱' } },
    hair: { zh: '頭髮', not: ['breakfast', 'milk'] },
    hungry: { zh: '肚子餓的', syllables: 'hun·gry', not: ['delicious', 'carefully'] },
    'dining table': { zh: '餐桌', syllables: 'din·ing ta·ble', not: ['face', 'pavement'], meaning: 'the table where you eat', emoji: '🍽️', picture: 'dining-table.svg' },
    breakfast: { zh: '早餐', syllables: 'break·fast', not: ['crossing', 'face'] },
    muesli: { isEveryday: true, zh: '瑞士燕麥穀片', syllables: 'mues·li', not: ['socks', 'teeth'], meaning: 'a breakfast food with grains, nuts and dry fruit', emoji: '🥣', picture: 'muesli.svg' },
    milk: { zh: '牛奶', not: ['teeth', 'crossing'] },
    bowl: { zh: '碗', not: ['crossing', 'teeth'] },
    spoon: { zh: '湯匙', not: ['crossing', 'teeth'] },
    plate: { zh: '盤子', not: ['toothpaste', 'hair'] },
    'boiled egg': { isEveryday: true, zh: '水煮蛋', not: ['lunch bag', 'watch'], meaning: 'an egg cooked in hot water', emoji: '🥚', picture: 'boiled-egg.svg' },
    delicious: { zh: '很好吃的', syllables: 'de·li·cious', not: ['hungry', 'carefully'] },
    'put on': { zh: '穿上、戴上', not: ['wake up', 'run'], meaning: 'to start to wear something', emoji: '🧥' },
    watch: { zh: '手錶', not: ['boiled egg', 'breakfast'] },
    'lunch bag': { zh: '餐袋', not: ['crossing', 'face'], meaning: 'a bag for your bowl, spoon and food', emoji: '🍱', picture: 'lunch-bag.svg' },
    'water bottle': { zh: '水壺', syllables: 'wa·ter bot·tle', not: ['green man', 'crossing'], meaning: 'a bottle for the water that you drink at school', emoji: '🚰', picture: 'water-bottle.svg' },
    'school bag': { zh: '書包', not: ['green man', 'crossing'], meaning: 'a bag for your school books', emoji: '🎒' },
    sock: { zh: '襪子', not: ['teeth', 'breakfast'] },
    shoe: { zh: '鞋子', not: ['bowl', 'milk'] },
    'say goodbye': { zh: '說再見', syllables: 'say good·bye', not: ['put on', 'brush'], meaning: 'to say "bye" when you leave', emoji: '👋' },
    leave: { zh: '離開、出門', not: ['brush', 'put on'] },
    run: { zh: '跑步', not: ['brush', 'put on'] },
    pavement: { isEveryday: true, zh: '人行道', syllables: 'pave·ment', not: ['spoon', 'milk'], meaning: 'the part next to the road where people walk', emoji: '🚶', picture: 'pavement.svg' },
    stop: { zh: '停下來', not: ['brush', 'wash'], meaning: 'to not move any more', emoji: '🛑' },
    'traffic light': { zh: '紅綠燈', syllables: 'traf·fic light', not: ['breakfast', 'milk'], meaning: 'the red and green light at a road', emoji: '🚦' },
    wait: { zh: '等', not: ['brush', 'put on'], meaning: 'to stay in a place until something happens', emoji: '⏳' },
    'green man': { zh: '小綠人（行人綠燈）', not: ['boiled egg', 'school bag'], meaning: 'the light that tells you to walk across the road', emoji: '🚦', picture: 'green-man.svg' },
    carefully: { zh: '小心地', syllables: 'care·ful·ly', not: ['breakfast', 'teeth'], meaning: 'in a safe way, thinking about what you do', emoji: '👀' },
    crossing: { isEveryday: true, zh: '行人穿越道', syllables: 'cross·ing', not: ['breakfast', 'boiled egg'], meaning: 'a safe place to walk across the road', emoji: '🚸', picture: 'crossing.svg' },
    // I am home
    'front door': { zh: '大門', not: ['bowl', 'slippers'], meaning: 'the main door of a home', emoji: '🚪' },
    'take off': { zh: '脫下', not: ['rinse', 'run'], meaning: 'to stop wearing something', emoji: '👞' },
    'shoe rack': { isEveryday: true, zh: '鞋架', not: ['faucet', 'spoon'], meaning: 'You put your shoes on this at home.', emoji: '👟', picture: 'shoe-rack.svg' },
    slippers: { isEveryday: true, zh: '拖鞋', syllables: 'slip·pers', not: ['kitchen', 'faucet'], meaning: 'soft shoes that you wear at home', emoji: '🩴', picture: 'slippers.svg' },
    study: { zh: '書房', syllables: 'stud·y', not: ['shampoo', 'spoon'], sense: { meaning: 'a room at home where you read and work', emoji: '🪑' } },
    kitchen: { zh: '廚房', syllables: 'kitch·en', not: ['shampoo', 'slippers'] },
    sponge: { isEveryday: true, zh: '海綿', not: ['front door', 'kitchen'], meaning: 'a soft thing that you use to wash dishes', emoji: '🧽' },
    'washing-up liquid': { isEveryday: true, zh: '洗碗精', syllables: 'wash·ing-up liq·uid', note: 'washing-up liquid 是英式英文，美式英文叫 dish soap', not: ['pyjamas', 'slippers'], meaning: 'soap for washing bowls and plates', emoji: '🧴', picture: 'washing-up-liquid.svg' },
    'dish rack': { isEveryday: true, zh: '碗盤架', not: ['pyjamas', 'shampoo'], meaning: 'You put clean, wet bowls and plates on this.', emoji: '🍽️', picture: 'dish-rack.svg' },
    dry: { zh: '變乾、擦乾', not: ['open', 'read'], meaning: 'to stop being wet, or to take the water off something', emoji: '🌬️' },
    pyjamas: { zh: '睡衣', syllables: 'py·ja·mas', not: ['bowl', 'faucet'] },
    shower: { zh: '淋浴、沖澡', syllables: 'show·er', not: ['faucet', 'shoe rack'], sense: { meaning: 'When you wash your body under water, you have this.', emoji: '🚿' } },
    shampoo: { zh: '洗髮精', syllables: 'sham·poo', not: ['slippers', 'spoon'] },
    body: { zh: '身體', syllables: 'bod·y', not: ['shoe rack', 'faucet'] },
    clean: { zh: '乾淨的', not: ['hungry', 'quietly'], meaning: 'not dirty', emoji: '✨' },
    hairdryer: { isEveryday: true, zh: '吹風機', syllables: 'hair·dry·er', not: ['hungry', 'quietly'], meaning: 'a machine that dries your hair with warm air', emoji: '💨', picture: 'hairdryer.svg' },
    dirty: { zh: '髒的', syllables: 'dirt·y', not: ['hungry', 'delicious'], meaning: 'not clean', emoji: '👕', picture: 'dirty.svg' },
    clothes: { zh: '衣服', not: ['faucet', 'kitchen'] },
    'inside out': { isEveryday: true, zh: '裡外翻反的', syllables: 'in·side out', not: ['hungry', 'delicious'], meaning: 'with the inside on the outside', emoji: '🔄', picture: 'inside-out.svg' },
    'laundry basket': { isEveryday: true, zh: '洗衣籃', syllables: 'laun·dry bas·ket', not: ['faucet', 'body'], meaning: 'You put dirty clothes in this.', emoji: '🧺' },
    // Ready for bed
    lamp: { zh: '檯燈', not: ['pillow', 'homework'] },
    'communication book': { isEveryday: true, zh: '聯絡簿', syllables: 'com·mu·ni·ca·tion book', not: ['bedroom', 'grass'], meaning: 'Your teacher and your dad write to each other in this.', emoji: '📒' },
    homework: { zh: '回家作業', syllables: 'home·work', not: ['tired', 'bedroom'] },
    sign: { isEveryday: true, zh: '簽名', not: ['brushes', 'closes'], meaning: 'to write your name on something', emoji: '✍️' },
    pen: { zh: '筆', not: ['pillow', 'mirror'] },
    timetable: { zh: '課表', syllables: 'time·ta·ble', not: ['tired', 'quietly'] },
    maths: { zh: '數學', note: 'maths 是英式英文，美式英文是 math', not: ['pillow', 'zip'] },
    music: { zh: '音樂', syllables: 'mu·sic', not: ['pillow', 'zip'] },
    textbook: { isEveryday: true, zh: '課本', syllables: 'text·book', not: ['bedrooms', 'stairs'], meaning: 'a book that you use in lessons', emoji: '📘' },
    notebook: { zh: '筆記本', syllables: 'note·book', not: ['bedroom', 'teeth'] },
    'pencil case': { isEveryday: true, zh: '鉛筆盒', syllables: 'pen·cil case', not: ['lesson', 'playground'], meaning: 'You keep your pens and pencils in this.', emoji: '✏️', picture: 'pencil-case.svg' },
    rubber: { zh: '橡皮擦', syllables: 'rub·ber', note: 'rubber 是英式英文，美式英文叫 eraser', not: ['bedroom', 'tired'], meaning: 'You use this to take away pencil writing.', emoji: '✏️', picture: 'rubber.svg' },
    ruler: { zh: '尺', syllables: 'rul·er', not: ['bedroom', 'tired'] },
    compass: { isEveryday: true, zh: '圓規', syllables: 'com·pass', note: '畫圓的圓規也叫 a pair of compasses。compass 還可以指指南針', not: ['bedroom', 'tired'], meaning: 'You draw circles with this.', emoji: '📐', picture: 'compass.svg' },
    'set square': { isEveryday: true, zh: '三角板', note: 'set square 是英式英文，美式英文叫 triangle', not: ['bedroom', 'homework'], meaning: 'You draw straight lines and corners with this flat triangle.', emoji: '📐', picture: 'set-square.svg' },
    zip: { isEveryday: true, zh: '拉鍊', note: 'zip 是英式英文，美式英文叫 zipper', not: ['maths', 'homework'], meaning: 'You pull this to open or close a bag.', emoji: '👜', picture: 'zip.svg' },
    bedroom: { zh: '臥室', syllables: 'bed·room', not: ['ruler', 'timetable'] },
    hug: { isEveryday: true, zh: '擁抱、抱抱', not: ['tired', 'homework'], meaning: 'You put your arms around someone you love.', emoji: '🤗' },
    pillow: { isEveryday: true, zh: '枕頭', syllables: 'pil·low', not: ['homework', 'zip'], meaning: 'You put your head on this in bed.', emoji: '🛏️', picture: 'pillow.svg' },
    blanket: { zh: '毯子', syllables: 'blan·ket', not: ['timetable', 'homework'] },
    'turn off': { zh: '關掉（電燈、水）', not: ['run', 'wait'] },
    close: { zh: '閉上、關上', not: ['wait', 'run'] },
    tired: { zh: '累的', not: ['delicious', 'empty'] },
    // Good morning, class
    'school gate': { zh: '校門', not: ['pencil case', 'lesson'], meaning: 'the big door in the wall around a school', emoji: '🏫' },
    guard: { isEveryday: true, zh: '警衛', not: ['hook', 'window'], meaning: 'a person who keeps a place safe', emoji: '👮' },
    stairs: { zh: '樓梯', not: ['homework', 'lesson'], meaning: 'You walk up these to go to a higher floor.', emoji: '🪜', picture: 'stairs.svg' },
    classroom: { zh: '教室', syllables: 'class·room', not: ['pencil case', 'homework'] },
    seat: { zh: '座位', not: ['grass', 'tired'], meaning: 'a place where you sit', emoji: '💺' },
    'put away': { isEveryday: true, zh: '收好、放好', syllables: 'put a·way', not: ['turn off', 'read'], meaning: 'to put something in its place', emoji: '🗄️' },
    backpack: { zh: '後背包、書包', syllables: 'back·pack', not: ['teacher', 'lesson'] },
    hook: { isEveryday: true, zh: '掛鉤', not: ['lesson', 'teacher'], meaning: 'You hang a bag or a coat on this.', emoji: '🪝' },
    'take out': { isEveryday: true, zh: '拿出來', not: ['turn off', 'wait'], meaning: 'to move something out of a bag or a box', emoji: '👜' },
    'turn in': { isEveryday: true, zh: '交出去（交作業）', note: 'turn in 是美式英文，英式英文常說 hand in', not: ['turn off', 'sit down'], meaning: 'to give your work to your teacher', emoji: '📥' },
    board: { zh: '黑板、白板', not: ['tired', 'shampoo'] },
    lesson: { zh: '一節課', syllables: 'les·son', not: ['window', 'hook'] },
    window: { zh: '窗戶', syllables: 'win·dow', not: ['teacher', 'lesson'] },
    bell: { zh: '鐘、鈴', not: ['seat', 'homework'] },
    teacher: { zh: '老師', syllables: 'teach·er', not: ['window', 'homework'] },
    ready: { zh: '準備好的', syllables: 'read·y', not: ['empty', 'delicious'] },
    // Football time
    'break time': { zh: '下課時間', note: 'break time 是英式英文，美式英文叫 recess', not: ['grass', 'winner'], meaning: 'the time between lessons when you can play', emoji: '🛝' },
    'football pitch': { isEveryday: true, zh: '足球場', syllables: 'foot·ball pitch', not: ['winner', 'break time'], meaning: 'the place where people play football', emoji: '🏟️' },
    grass: { zh: '草地', not: ['winner', 'team'] },
    'football match': { zh: '足球比賽', syllables: 'foot·ball match', not: ['gloves', 'quietly'], meaning: 'a game of football between two teams', emoji: '⚽' },
    'split into teams': { isEveryday: true, zh: '分隊', syllables: 'split in·to teams', not: ['score a goal', 'miss a shot'], meaning: 'to make two or more teams from one group', emoji: '👥' },
    team: { zh: '隊伍', not: ['glove', 'net'] },
    goalkeeper: { isEveryday: true, zh: '守門員', syllables: 'goal·keep·er', not: ['grass', 'break time'], meaning: 'the player who stops the ball in front of the goal', emoji: '🧤' },
    glove: { zh: '手套', not: ['teams', 'winners'] },
    net: { zh: '球門網', not: ['break time', 'winner'], meaning: 'the back part of a football goal', emoji: '🥅' },
    dribble: { isEveryday: true, zh: '帶球、盤球', syllables: 'drib·ble', not: ['wear', 'drink'], meaning: 'to move the ball with small kicks when you run', emoji: '⚽' },
    defender: { isEveryday: true, zh: '防守球員', syllables: 'de·fend·er', not: ['top corners', 'break times'], meaning: 'a player who stops the other team', emoji: '🛡️' },
    'fake turn': { isEveryday: true, zh: '假動作轉身', note: '說足球時，英文也常用 feint', not: ['break time', 'grass'], meaning: 'You look one way, but you go the other way.', emoji: '↩️' },
    shoot: { isEveryday: true, zh: '射門', not: ['shake hands', 'drink'], meaning: 'to kick the ball at the goal', emoji: '🥅' },
    'miss a shot': { isEveryday: true, zh: '射門沒進', not: ['grass', 'winner'], meaning: 'to shoot but not score a goal', emoji: '😣' },
    pass: { isEveryday: true, zh: '傳球', not: ['wears', 'drinks'], meaning: 'to kick the ball to a player in your team', emoji: '➡️' },
    kick: { zh: '踢', not: ['wear', 'drink'] },
    'top corner': { zh: '（球門）上角', syllables: 'top cor·ner', not: ['winner', 'break time'], meaning: 'the high part of the goal, on the left or right', emoji: '🥅', picture: 'top-corner.svg' },
    'score a goal': { zh: '進球得分', not: ['put on', 'football pitch'], meaning: 'to get the ball into the goal', emoji: '🎉' },
    winner: { zh: '贏的人、優勝者', syllables: 'win·ner', not: ['gloves', 'nets'] },
    'shake hands': { zh: '握手', not: ['shoot', 'grass'], meaning: 'to hold the hand of another person to be friendly', emoji: '🤝' },
    // Three laps
    'running track': { isEveryday: true, zh: '跑道', syllables: 'run·ning track', not: ['shoelace', 'heart'], meaning: 'the path around a playground where people run', emoji: '🏃', picture: 'running-track.svg' },
    trainers: { zh: '運動鞋', syllables: 'train·ers', note: 'trainers 是英式英文，美式英文叫 sneakers', not: ['laps', 'benches'] },
    shoelace: { isEveryday: true, zh: '鞋帶', syllables: 'shoe·lace', not: ['laps', 'hearts'], meaning: 'You tie this to close your shoe.', emoji: '👟' },
    'warm up': { isEveryday: true, zh: '熱身', not: ['put on', 'bench'], meaning: 'to move your body gently before sport', emoji: '🤸' },
    stretch: { isEveryday: true, zh: '伸展', not: ['drink', 'borrow'], meaning: 'to make your arms and legs long', emoji: '🙆' },
    jump: { zh: '跳', not: ['drink', 'wear'] },
    lap: { isEveryday: true, zh: '（跑道的）一圈', not: ['shoelaces', 'hearts'], meaning: 'one time around a running track', emoji: '🔄' },
    'starting line': { zh: '起跑線', syllables: 'start·ing line', not: ['heart', 'shoelace'], meaning: 'the place where a run starts', emoji: '🚩' },
    playground: { zh: '操場、遊戲場', syllables: 'play·ground', not: ['shoelace', 'heart'] },
    heart: { isEveryday: true, zh: '心臟', not: ['bench', 'shoelace'], meaning: 'the part of your body that moves your blood', emoji: '❤️' },
    'keep going': { zh: '繼續下去、不停下來', syllables: 'keep go·ing', not: ['put on', 'bench'], meaning: 'to not stop', emoji: '💪' },
    'finish line': { zh: '終點線', syllables: 'fin·ish line', not: ['heart', 'break time'], meaning: 'the place where a run ends', emoji: '🏁' },
    breathe: { isEveryday: true, zh: '呼吸', not: ['wear', 'borrow'], meaning: 'to take air into your body and let it out', emoji: '😮‍💨' },
    bench: { isEveryday: true, zh: '長椅', not: ['heart', 'lap'], meaning: 'a long seat for two or more people', emoji: '🪑', picture: 'bench.svg' },
    'build strength': { isEveryday: true, zh: '增強力量', not: ['shoelace', 'bench'], meaning: 'to make your body strong', emoji: '🏋️' },
    // Clean and read
    'cleaning time': { zh: '打掃時間', syllables: 'clean·ing time', not: ['dustpan', 'librarian'], meaning: 'the time when everyone cleans the school', emoji: '🧼' },
    classmate: { zh: '同班同學', syllables: 'class·mate', not: ['brooms', 'pages'] },
    broom: { isEveryday: true, zh: '掃把', not: ['librarian', 'page'], meaning: 'You use this to sweep the floor.', emoji: '🧹' },
    sweep: { isEveryday: true, zh: '掃地', not: ['borrow', 'read'], meaning: 'to clean the floor with a broom', emoji: '🧹' },
    floor: { zh: '地板', not: ['library card', 'page'] },
    dustpan: { isEveryday: true, zh: '畚箕', syllables: 'dust·pan', not: ['floor', 'cleaning time'], meaning: 'You sweep the rubbish into this.', emoji: '🧹', picture: 'dustpan.svg' },
    cloth: { isEveryday: true, zh: '抹布', not: ['library card', 'chair'], meaning: 'You use this wet to clean a desk.', emoji: '🧽', picture: 'cloth.svg' },
    wipe: { isEveryday: true, zh: '擦', not: ['read', 'borrow'], meaning: 'to clean something with a cloth', emoji: '🧽' },
    rubbish: { isEveryday: true, zh: '垃圾', syllables: 'rub·bish', note: 'rubbish 是英式英文，美式英文叫 trash', not: ['classmate', 'librarian'], meaning: 'things that you do not want any more', emoji: '🚮' },
    bin: { zh: '垃圾桶', not: ['page', 'library card'] },
    push: { zh: '推', not: ['read', 'borrow'] },
    chair: { zh: '椅子', not: ['pages', 'floors'] },
    tidy: { zh: '整齊的、整理', syllables: 'ti·dy', not: ['drink', 'hungry'], sense: { meaning: 'with everything in the right place, or to make a place like this', emoji: '🧹' } },
    'school library': { zh: '學校圖書館', not: ['dustpan', 'page'], meaning: 'a room at school with many books', emoji: '📚' },
    quietly: { zh: '安靜地', syllables: 'qui·et·ly', not: ['heavy', 'tidy'], meaning: 'with no noise', emoji: '🤫' },
    bookshelf: { isEveryday: true, zh: '書架', syllables: 'book·shelf', not: ['quietly', 'tidy'], meaning: 'You put many books on this.', emoji: '📚', picture: 'bookshelf.svg' },
    'look for': { zh: '尋找', not: ['drink', 'sit down'], meaning: 'to try to find something', emoji: '🔍' },
    shelf: { zh: '（書架的）一層', not: ['rubbish', 'hungry'] },
    cover: { isEveryday: true, zh: '封面', syllables: 'cov·er', not: ['hungry', 'quietly'], meaning: 'the outside of a book', emoji: '📕' },
    page: { zh: '一頁', not: ['broom', 'bin'] },
    borrow: { zh: '借（來）', syllables: 'bor·row', not: ['sweep', 'wipe'] },
    librarian: { isEveryday: true, zh: '圖書館員', syllables: 'li·brar·i·an', not: ['dustpan', 'floor'], meaning: 'a person who works in a library', emoji: '🧑‍💼' },
    'library card': { zh: '借書證', not: ['floor', 'cleaning time'], meaning: 'You show this when you borrow books.', emoji: '🪪' },
    // Time to go home
    check: { isEveryday: true, zh: '檢查', not: ['drink', 'jump'], meaning: 'to look and see if everything is right', emoji: '✅' },
    workbook: { isEveryday: true, zh: '作業本、習作', syllables: 'work·book', not: ['lunch bags', 'drawers'], meaning: 'You write the answers to questions in this book.', emoji: '📝' },
    'pick up': { zh: '撿起來', not: ['drink it', 'line up'], meaning: 'to take something from the floor with your hand', emoji: '🫳' },
    empty: { zh: '空的', syllables: 'emp·ty', not: ['tired', 'hungry'] },
    cap: { isEveryday: true, zh: '鴨舌帽', not: ['tired', 'heavy'], meaning: 'a soft hat with a long front part', emoji: '🧢' },
    hat: { zh: '帽子', not: ['tired', 'heavy'] },
    drawer: { isEveryday: true, zh: '抽屜', not: ['homework', 'lesson'], meaning: 'You pull this out of a desk to put things in.', emoji: '🗄️', picture: 'drawer.svg' },
    heavy: { zh: '很重的', syllables: 'heav·y', not: ['hungry', 'tired'] },
    wave: { zh: '揮手', not: ['wear', 'tidy'], sense: { meaning: 'to move your hand to say hello or goodbye', emoji: '👋' } },
    'line up': { isEveryday: true, zh: '排隊', not: ['pick up', 'turn off'], meaning: 'to stand one behind another', emoji: '🚶' },
    // Check the date
    'convenience store': { isEveryday: true, zh: '便利商店', syllables: 'con·ve·nience store', not: ['baskets', 'receipts'], meaning: 'a small shop that is open for many hours', emoji: '🏪' },
    basket: { isEveryday: true, zh: '籃子', syllables: 'bas·ket', not: ['queue', 'price'], sense: { meaning: 'You carry your shopping in this.', emoji: '🧺' } },
    'shopping list': { zh: '購物清單', syllables: 'shop·ping list', not: ['hungry', 'quietly'], meaning: 'the names of the things that you want to buy', emoji: '📝' },
    fridge: { zh: '冰箱', note: 'fridge 是 refrigerator 的簡短說法', not: ['price', 'queue'] },
    bottle: { zh: '瓶子', syllables: 'bot·tle', not: ['queues', 'stairs'] },
    'expiry date': { isEveryday: true, zh: '有效日期', syllables: 'ex·pi·ry date', note: 'expiry date 是英式英文，美式英文叫 expiration date', not: ['queue', 'tongs'], meaning: 'Do not buy or eat the food after this day.', emoji: '📅', picture: 'expiry-date.svg' },
    choose: { zh: '選', not: ['drink', 'wait'], meaning: 'to say which one you want', emoji: '👉' },
    'stay good': { zh: '保持新鮮、不會壞', not: ['runs', 'waits'], meaning: 'to be safe and fresh to eat or drink', emoji: '👍' },
    'soya milk': { isEveryday: true, zh: '豆漿', syllables: 'soy·a milk', note: 'soya milk 是英式英文，美式英文叫 soy milk', not: ['queue', 'fridge'], meaning: 'a drink made from beans', emoji: '🥛', picture: 'soya-milk.svg' },
    'drinking yoghurt': { zh: '優酪乳', syllables: 'drink·ing yo·ghurt', note: '美式英文拼成 yogurt', not: ['queue', 'fridge'], meaning: 'yoghurt that you can drink', emoji: '🥤', picture: 'drinking-yoghurt.svg' },
    buy: { zh: '買', not: ['wait', 'run'], meaning: 'to get something with money', emoji: '🛒' },
    'shop assistant': { isEveryday: true, zh: '店員', syllables: 'shop as·sis·tant', note: 'shop assistant 是英式英文，美式英文叫 clerk', not: ['basket', 'fridge'], meaning: 'a person who works in a shop', emoji: '🧑‍💼' },
    fresh: { isEveryday: true, zh: '新鮮的', not: ['tired', 'quickly'], sense: { meaning: 'new and good to eat', emoji: '🥬' } },
    pay: { isEveryday: true, zh: '付錢', not: ['melt', 'peel'], meaning: 'to give money for something', emoji: '💵' },
    // How much is it?
    queue: { isEveryday: true, zh: '排隊的隊伍', note: 'queue 是英式英文，美式英文叫 line', not: ['price', 'receipt'], meaning: 'a line of people who are waiting', emoji: '🧍' },
    counter: { isEveryday: true, zh: '櫃檯', syllables: 'coun·ter', not: ['queue', 'price'], meaning: 'the long table where you pay', emoji: '🏪', picture: 'counter.svg' },
    scan: { isEveryday: true, zh: '掃描條碼', not: ['drinks', 'waits'], meaning: 'to read the price with a machine', emoji: '📠', picture: 'scan.svg' },
    add: { zh: '加起來', not: ['drink', 'melt'], meaning: 'to put numbers together', emoji: '➕' },
    price: { isEveryday: true, zh: '價錢', not: ['queues', 'zips'], meaning: 'how much money you pay for something', emoji: '🏷️' },
    cash: { isEveryday: true, zh: '現金', not: ['queue', 'zip'], meaning: 'money in notes and coins', emoji: '💵' },
    tap: { isEveryday: true, zh: '（把卡片）輕觸感應', not: ['melt', 'drink'], meaning: 'to touch a machine with your card to pay', emoji: '📲' },
    'credit card': { isEveryday: true, zh: '信用卡', syllables: 'cred·it card', not: ['queue', 'price'], meaning: 'a card from a bank for paying', emoji: '💳' },
    purse: { isEveryday: true, zh: '小錢包', note: '英式英文的 purse 是小錢包。美式英文的 purse 多半是女用手提包，零錢包叫 coin purse', not: ['queue', 'counter'], meaning: 'a small bag for your money', emoji: '👛' },
    'trouser pocket': { zh: '長褲口袋', syllables: 'trou·ser pock·et', note: '美式英文叫 pants pocket', not: ['queue', 'price'], meaning: 'a place in your trousers for small things', emoji: '👖', picture: 'trouser-pocket.svg' },
    note: { isEveryday: true, zh: '紙鈔', note: 'note 是英式英文，美式英文叫 bill', not: ['queue', 'zip'], meaning: 'paper money', emoji: '💵' },
    receipt: { isEveryday: true, zh: '收據、發票', syllables: 're·ceipt', not: ['queue', 'counter'], meaning: 'the paper that shows what you paid', emoji: '🧾' },
    change: { zh: '找的零錢', not: ['queue', 'counter'], meaning: 'the money that you get back when you pay too much', emoji: '🪙' },
    count: { zh: '數', not: ['drink', 'melt'], meaning: 'to say one, two, three… to see how many there are', emoji: '🔢' },
    coin: { isEveryday: true, zh: '硬幣', not: ['receipts', 'pockets'], meaning: 'a small, round piece of money', emoji: '🪙' },
    'put back': { isEveryday: true, zh: '放回去', not: ['drink it', 'tap it'], meaning: 'to put something in its old place again', emoji: '↩️' },
    pocket: { zh: '口袋', syllables: 'pock·et', not: ['price', 'receipt'] },
    'plastic bag': { zh: '塑膠袋', syllables: 'plas·tic bag', not: ['tired', 'quickly'], meaning: 'a thin bag that a shop sells', emoji: '🛍️', picture: 'plastic-bag.svg' },
    'shopping bag': { zh: '購物袋', syllables: 'shop·ping bag', not: ['receipt', 'price'], meaning: 'a strong bag for your shopping that you use many times', emoji: '🛍️' },
    // Hot and cold
    smell: { zh: '聞起來', not: ['waits', 'pays'] },
    'tea egg': { zh: '茶葉蛋', not: ['lids', 'fridges'], meaning: 'an egg cooked in tea', emoji: '🥚', picture: 'tea-egg.svg' },
    pot: { isEveryday: true, zh: '鍋子', not: ['price', 'receipt'], meaning: 'You cook food in this.', emoji: '🍲' },
    tongs: { isEveryday: true, zh: '夾子', not: ['steam', 'price'], meaning: 'You pick up hot food with these.', emoji: '🥢', picture: 'tongs.svg' },
    careful: { zh: '小心的', syllables: 'care·ful', not: ['quickly', 'steam'], meaning: 'thinking about what you do, so nothing bad happens', emoji: '⚠️' },
    'microwave meal': { isEveryday: true, zh: '微波食品', syllables: 'mi·cro·wave meal', not: ['queue', 'price'], meaning: 'food in a box that you make hot in a microwave', emoji: '🍱' },
    'heat up': { isEveryday: true, zh: '加熱', not: ['wear it', 'peel it'], meaning: 'to make food hot', emoji: '🔥' },
    microwave: { isEveryday: true, zh: '微波爐', syllables: 'mi·cro·wave', not: ['steam', 'price'], meaning: 'a machine that makes food hot quickly', emoji: '♨️', picture: 'microwave.svg' },
    'ice cream': { zh: '冰淇淋', not: ['fridge', 'pot'] },
    freezer: { isEveryday: true, zh: '冷凍櫃', syllables: 'freez·er', not: ['price', 'steam'], meaning: 'a very cold box that keeps ice cream hard', emoji: '🧊' },
    strawberry: { zh: '草莓', syllables: 'straw·ber·ry', not: ['steam', 'tongs'] },
    lid: { isEveryday: true, zh: '蓋子', not: ['price', 'steam'], meaning: 'the top of a box or a pot', emoji: '🥡', picture: 'lid.svg' },
    steam: { isEveryday: true, zh: '蒸氣', not: ['freezer', 'price'], meaning: 'the hot, white air from hot water or food', emoji: '♨️' },
    peel: { isEveryday: true, zh: '剝殼、剝皮', not: ['wear', 'wait'], meaning: 'to take off the outside of an egg or a fruit', emoji: '🥚', picture: 'peel.svg' },
    melt: { isEveryday: true, zh: '融化', not: ['pays', 'waits'], meaning: 'to change from ice to water', emoji: '🫠' },
    recycle: { isEveryday: true, zh: '回收', syllables: 're·cy·cle', not: ['wear', 'drink'], meaning: 'to use old paper, plastic or glass to make new things', emoji: '♻️' },
    'throw away': { zh: '丟掉', syllables: 'throw a·way', not: ['wear', 'drink'], meaning: 'to put something in the bin', emoji: '🚮' },
    full: { zh: '吃飽的', not: ['quickly', 'strawberry'], sense: { meaning: 'not hungry any more', emoji: '😋' } }
};

// "I {put on} my {socks:sock}." -> ['I ', { text: 'put on', word: 'put on' }, ' my ', { text: 'socks', word: 'sock' }, '.']
const splitRoutineLine = line => line.split(/(\{[^}]+\})/).filter(Boolean).map((part) => {
    if (part[0] !== '{') return part;
    const [text, word = text] = part.slice(1, -1).split(':');
    return { text, word };
});
const getRoutineLineText = line => splitRoutineLine(line).map(part => part.text ?? part).join('');
