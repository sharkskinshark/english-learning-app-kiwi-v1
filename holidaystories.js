// A short text for the page of a holiday, in English for the child and in Chinese below it,
// with the pages that the facts come from. Lunar New Year's text follows the zodiac year.
const HOLIDAY_STORIES = {
    nationalday: () => ({
        en: "October 10 is Taiwan's National Day. It is a national holiday, so people have a day off. There is a big celebration in front of the Presidential Office in Taipei. Planes, helicopters and fighter jets fly across the sky. A marching band plays, and people sing and dance in colourful performances. There is a lively parade, too. Guests come from other countries, and Taiwanese people who live overseas come back to join in. At night, there are fireworks!",
        zh: '10 月 10 日是台灣的國慶日，也是國定假日，大家放假一天。台北的總統府前面會舉行盛大的慶祝活動。飛機、直升機和戰鬥機飛過天空，樂儀隊演奏，還有熱鬧的歌舞表演和遊行。外國賓客會來參加，住在海外的僑胞也會回來一起慶祝。晚上還有煙火！每年的節目會有一點不同。',
        sources: [
            ['放假規定：紀念日及節日實施條例', 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0020095'],
            ['飛機、直升機、表演、遊行：自由時報 2026-10-10', 'https://news.ltn.com.tw/news/politics/breakingnews/5601689'],
            ['外國賓客：中央社 2026-10-10', 'https://focustaiwan.tw/society/202610105001'],
            ['僑胞參加國慶大會：僑務委員會', 'https://roc-taiwan.org/uploads/sites/43/2026/07/活動須知.pdf'],
            ['國慶焰火：中央社訊息平台', 'https://www.cna.com.tw/postwrite/chi/445275']
        ]
    }),
    peacememorial: () => ({
        en: 'February 28 is Peace Memorial Day. It is a quiet day to remember. On February 27, 1947, government agents hit a person who was selling cigarettes, and a man nearby was shot and killed. The next day, many people went out to the streets. Soldiers came later, and many people were hurt or killed. For many years, it was hard to talk about this. Later, presidents said sorry. Today, flags fly at half-mast. We remember, we listen, and we hope for peace.',
        zh: '2 月 28 日是和平紀念日，是安靜紀念的日子。1947 年 2 月 27 日，政府的查緝人員打傷一位賣香菸的人，旁邊一位民眾中槍過世。第二天，許多人走上街頭。後來軍隊來了，很多人受傷或過世。之後很多年，大家不太能談這件事。後來總統向大家道歉。現在這一天全國會降半旗。我們記得、傾聽，也希望永遠和平。',
        sources: [
            ['1947 年的經過：二二八事件紀念基金會', 'https://www.228.org.tw/preface'],
            ['1947 年的經過、總統道歉：總統府', 'https://english.president.gov.tw/NEWS/7090'],
            ['軍隊與 1947 年的事件：台灣政府入口網', 'https://taiwan.gov.tw/content_3.php'],
            ['正式英文名稱 Peace Memorial Day：法務部主管法規', 'https://mojlaw.moj.gov.tw/NewsContentE.aspx?id=89&lan=E'],
            ['全國下半旗：紀念日及節日實施條例', 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0020095']
        ]
    }),
    chinesenewyear: (today) => {
        const zodiac = getShownZodiac(today);
        if (!zodiac) return null;
        const { year, title, name, start, isComing } = zodiac;
        const [month, day] = start.split('-').slice(1).map(Number);
        const monthName = month === 1 ? 'January' : 'February';
        const article = /^[AEIOU]/.test(title) ? 'an' : 'a';
        const isGoat = title === 'Goat';
        return {
            en: `The Chinese zodiac has twelve animals. Each year has its own animal. The animal changes on Lunar New Year's Day, not on January 1. In ${year}, Lunar New Year's Day ${isComing ? 'is' : 'was'} ${monthName} ${day}. ${isComing ? `Then the Year of the ${title} begins!` : `Now it is the Year of the ${title}!`} A baby who is born in this zodiac year is ${article} ${title}.${isGoat ? ' Some people say Year of the Sheep, because the Chinese word 羊 can mean a goat or a sheep.' : ''}`,
            zh: `十二生肖有十二種動物，每年一種。生肖在農曆初一更換，不是 1 月 1 日。${year} 年的初一是 ${month} 月 ${day} 日，從那天起是${name}年。在這個生肖年出生的寶寶就屬${name}。${isGoat ? '英文說 Goat 或 Sheep 都可以，因為中文的「羊」兩種都包括。' : ''}`,
            sources: [
                [`${year} 年的農曆日期：香港天文台`, `https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T${year}c.txt`],
                ['生肖年從初一起算：香港天文台', 'https://www.hko.gov.hk/tc/%E5%A4%A9%E6%B0%A3%E9%9A%A8%E7%AD%86/101852/%E8%BE%B2%E6%9B%86%E5%B9%B4%E7%9A%84%E5%B9%B2%E6%94%AF%E4%BA%A4%E6%9B%BF'],
                isGoat && ['「羊」是 goat 或 sheep：皇家安大略博物館', 'https://rom.on.ca/en/node/12962']
            ].filter(Boolean)
        };
    }
};
