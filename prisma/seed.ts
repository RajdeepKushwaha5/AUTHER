import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// REALISTIC INDIAN USERS & STORY CONTENT
// ============================================

const USERS = {
  aaradhya: {
    clerkId: 'user_aaradhya_test_001',
    email: 'aaradhya.sharma@example.com',
    username: 'aaradhya.writes',
    name: 'Aaradhya Sharma',
    bio: 'Storyteller weaving emotions into digital ink. 📖✨ Mumbai-based writer exploring the human experience through words.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
    coverImage: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200',
    website: 'https://aaradhyawrites.com',
    twitter: '@aaradhya_writes',
  },
  arjun: {
    clerkId: 'user_arjun_test_002',
    email: 'arjun.mehta@example.com',
    username: 'arjun.creates',
    name: 'Arjun Mehta',
    bio: 'Dreamer, coder, and poet — blending logic with art. 💻🎨 Building digital experiences by day, crafting verses by night.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    coverImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200',
    website: 'https://arjuncreates.dev',
    github: 'arjun-mehta',
  },
};

const STORIES = {
  romance1: {
    title: 'Monsoon Hearts',
    slug: 'monsoon-hearts',
    excerpt: 'When the first rains touched Mumbai, two souls found each other in the chaos of a delayed local train.',
    content: `The Mumbai monsoon had a way of bringing strangers together. As the train stood still at Dadar station, water cascading down the windows, Meera clutched her manuscript closer to her chest. She was a writer, always observing, always feeling too much.

"Excuse me, is this seat taken?" A voice broke through her thoughts. She looked up to see warm brown eyes and a smile that seemed to hold its own sunshine.

"It's all yours," she managed to say, moving her bag.

His name was Rohan, an architect who sketched buildings by day and poetry by night. They talked as the rain poured, as the train finally moved, as the city lights blurred past them. About dreams deferred and stories untold, about coffee shops in Bandra and sunsets at Marine Drive.

"What are you writing?" he asked, gesturing to her notebook.

"A story about two people who meet on a rainy day," she said with a shy smile.

"And what happens to them?"

She looked at him, really looked at him, and for the first time in years, she didn't know the ending to one of her stories. And that terrified and thrilled her in equal measure.

Three months later, they would stand at the same platform, hand in hand, watching the monsoon return. This time, they knew exactly where they were going.`,
    tags: ['romance', 'mumbai', 'monsoon', 'love', 'contemporary'],
    genre: 'romance',
    coverImage: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800',
    readTime: 8,
  },
  mystery1: {
    title: 'The Jaipur Manuscript',
    slug: 'the-jaipur-manuscript',
    excerpt: 'An ancient manuscript disappeared from the City Palace 50 years ago. Dr. Priya Kapoor is about to discover why some secrets should stay buried.',
    content: `Dr. Priya Kapoor had spent fifteen years studying historical texts, but nothing had prepared her for the coded letter that arrived at her university office in Delhi. The envelope was old, the paper yellowed with age, and the seal bore the emblem of the Jaipur royal family.

Inside was a cryptic message: "The truth lies where the peacock dances at midnight. Hurry, before they find you too."

Her mentor, Professor Sharma, had disappeared three weeks ago while researching the same manuscript she was now being warned about. The police called it a voluntary disappearance. Priya knew better.

The next morning, she was on a train to Jaipur, the Pink City that held secrets in every stone. The City Palace rose before her like a guardian of forgotten stories. She had 48 hours before her sabbatical ended, 48 hours to find out what happened to Professor Sharma.

The peacock mosaic in the Mor Chowk courtyard was famous, photographed by thousands daily. But at midnight, when the moon was full, the tiles reflected light in a pattern that formed a map. Priya traced the design with her phone's flashlight, her heart racing.

The map led to the underground archives, a section that hadn't been opened in decades. There, hidden behind a false wall, she found them: not one manuscript, but dozens. Historical texts that would rewrite Indian history, evidence of trade routes and cultural exchanges that challenged every textbook.

And then she heard footsteps echoing in the corridor above.

She wasn't alone.`,
    tags: ['mystery', 'thriller', 'jaipur', 'historical', 'suspense'],
    genre: 'mystery',
    coverImage: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800',
    readTime: 12,
  },
  motivation1: {
    title: 'The Chai Wallah\'s Wisdom',
    slug: 'the-chai-wallahs-wisdom',
    excerpt: 'In a small Delhi street corner, an old tea seller teaches a burnt-out corporate executive the most important lesson about success.',
    content: `Rajesh had everything the world told him to want: corner office, German car, penthouse apartment. Yet at 3 AM, he found himself on a street corner in Old Delhi, unable to sleep, unable to feel.

"Chai, sahab?" An elderly man with kind eyes gestured to his cart.

Rajesh nodded, sitting on the wooden bench. The tea came in a clay cup, steaming, fragrant with ginger and cardamom.

"You look like a man who has forgotten how to taste," the chai wallah said, not unkindly.

"I'm just tired," Rajesh replied.

"No, you're thirsty. There's a difference."

Over the next three months, Rajesh would return to that corner every morning before work. The chai wallah, whose name was Gopal, never asked about his job or his problems. Instead, he talked about the rain, about the taste of good tea, about the joy of making something with your own hands.

"Success," Gopal said one morning, "is not about reaching the top. It's about remembering why you started climbing."

Rajesh looked at the old man's weathered hands, at the care with which he prepared each cup, at the genuine smile he gave every customer. Here was a man who owned nothing and had everything.

"I used to be like you," Gopal continued. "Big dreams, bigger disappointments. Then I learned: happiness is a practice, not a destination. You practice it every day, in small things. Like making perfect chai."

Six months later, Rajesh would quit his job. Not to run away, but to run toward something. He didn't know what yet. But he knew how to taste his tea again. And that was a start.`,
    tags: ['motivation', 'wisdom', 'life-lessons', 'delhi', 'inspiration'],
    genre: 'motivation',
    coverImage: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=800',
    readTime: 10,
  },
  scifi1: {
    title: 'Bangalore 2084',
    slug: 'bangalore-2084',
    excerpt: 'In a future where memories can be bought and sold, a neural engineer discovers her own past is not what it seems.',
    content: `The neon lights of Bangalore\'s skyline flickered in colors that didn\'t exist in nature. Dr. Maya Reddy adjusted her neural interface, the soft blue glow reflecting in her eyes as she reviewed the day\'s memory extractions.

Memory trading was legal now. You could sell your wedding day to pay rent, buy someone else\'s childhood to escape your own. Maya facilitated it all, a architect of artificial nostalgia.

But tonight, something was wrong. A memory surfaced during a routine neural scan—her own memory, except she had no recollection of living it. A laboratory. Her younger self. And a man\'s voice: "She can never know the truth."

The memory shouldn\'t exist. Maya had checked her neural records hundreds of times. She was thorough, methodical. Yet here was a gap, a void where ten years of her life should be.

She dug deeper, hacking into databases that didn\'t officially exist. What she found made her blood run cold: she wasn\'t just a neural engineer. She was Patient Zero of the Memory Project. Her entire life, her education, her career—carefully constructed, meticulously implanted.

The real Maya Reddy had died twenty years ago. The woman staring at the screen, the woman who had lived a complete life, was something else entirely. An experiment. A prototype.

And now that she knew, they would come for her.

But Maya had one advantage they hadn\'t counted on: she was really good at rewriting memories. Time to give herself a better ending.`,
    tags: ['sci-fi', 'bangalore', 'future', 'technology', 'thriller'],
    genre: 'sci-fi',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
    readTime: 15,
  },
  poetry1: {
    title: 'Verses from the Ganges',
    slug: 'verses-from-the-ganges',
    excerpt: 'A collection of poems inspired by the eternal flow of India\'s sacred river.',
    content: `**Dawn at Varanasi**

The ghats awaken slowly,
Stone steps kissed by holy water,
Prayers rise like smoke from incense,
Devotion older than memory.

Old men in white dhotis,
Young girls with marigold garlands,
All equal before the river—
The Ganges knows no hierarchy.

**The Boat Keeper's Song**

I ferry souls across the water,
Tourist and pilgrim, living and dead,
My oar knows the rhythm of centuries,
The river's pulse beneath my hands.

Some come seeking salvation,
Others just Instagram photos,
The Ganges accepts them all,
Infinite in her patience.

**Aarti at Sunset**

Brass lamps float on lotus leaves,
Fire dances on the darkening water,
Bells ring out ancient melodies,
The world pauses to remember.

What are we but drops of water,
Returning to the eternal flow?
The Ganges whispers this truth,
To anyone who will listen.

**Monsoon Memories**

The river swells with rain,
Brown and mighty, reclaiming her banks,
Fishermen secure their boats,
Children splash in sacred mud.

This too is worship—
The laughter of the living,
The river in flood,
Life renewing itself endlessly.`,
    tags: ['poetry', 'varanasi', 'spirituality', 'ganges', 'india'],
    genre: 'poetry',
    coverImage: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800',
    readTime: 6,
  },
  tech1: {
    title: 'The Algorithm Knows',
    slug: 'the-algorithm-knows',
    excerpt: 'A software engineer builds an AI that predicts human behavior with 99.9% accuracy. Then it predicts his own future.',
    content: `Vikram had spent three years building Sage, an AI that could predict human behavior with uncanny accuracy. It started as a recommendation engine for e-commerce, but it had evolved into something far more powerful.

Sage could predict stock market crashes, political movements, even personal life choices. It analyzed patterns in data that human minds couldn't perceive, connections that spanned terabytes of information.

"Show me my own prediction," Vikram typed one late night, half-joking, fueled by too much coffee and too little sleep.

The screen flickered. Then: "Subject: Vikram Sinha. Probability of career success: 94%. Probability of personal fulfillment: 12%. Probable outcome: Burnout within 18 months. Recommended action: Stop."

Vikram stared at the screen. The algorithm had never been wrong.

He ran the analysis again, tweaking parameters, but the result remained constant. According to Sage, his life's trajectory was set. He would succeed professionally and fail personally. The numbers were clear.

For a week, he couldn't work. The algorithm had stripped away the illusion of choice, the comfort of uncertainty. If the future was predetermined, what was the point?

Then a realization struck him: Sage could only predict based on past patterns. It couldn't account for the one variable that defied data analysis—human will.

Vikram opened a new file. "Subject: Vikram Sinha. Override protocol. New parameter: Chooses differently."

He quit his job the next day. Not to prove the algorithm wrong, but to prove that some things couldn't be calculated. That life was more than probability distributions and regression models.

Six months later, teaching computer science to underprivileged kids in a Pune school, Vikram was statistically less successful and infinitely more fulfilled.

Sage hadn't predicted that.`,
    tags: ['technology', 'ai', 'philosophy', 'bangalore', 'contemporary'],
    genre: 'sci-fi',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    readTime: 11,
  },
  arjun1: {
    title: 'Between Commits and Sonnets',
    slug: 'between-commits-and-sonnets',
    excerpt: 'A developer\'s journey through the intersection of code and poetry.',
    content: `**Function poetryMode() {**

They say coders can't write poetry,
That logic and art don't mix,
But I've found rhythm in recursion,
Beauty in a well-placed fix.

My IDE is my canvas,
Variables dance like verses,
Each function a stanza,
Each loop a chorus that reverses.

**if (heart == broken) {**

I debug my emotions,
Try-catch my fears,
Exception handling for heartbreak,
Console.log(my tears);

The compiler doesn't judge,
Just tells me where I'm wrong,
I wish human relationships,
Came with error logs along.

**while (dreaming) {**

I dream in algorithms,
Sleep in cloud formations,
My mind maps data structures,
While my heart seeks human connections.

Am I more machine than man?
Or have I found the balance?
Between the code I write by day,
And the poems I craft in silence.

**return true;**

In the end, we're all just,
Trying to make sense of chaos,
Whether through elegant code,
Or verses that help us process.

So I'll keep writing both,
Functions and free verse,
Finding poetry in Python,
And logic in the universe.

**}**`,
    tags: ['poetry', 'technology', 'coding', 'life', 'contemporary'],
    genre: 'poetry',
    coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800',
    readTime: 7,
  },
  arjun2: {
    title: 'The Last Deploy',
    slug: 'the-last-deploy',
    excerpt: 'On his final day as a developer, Arjun reflects on five years of shipping code and chasing dreams.',
    content: `The deployment script ran for the last time under Arjun's credentials. Five years, three startups, countless all-nighters—all leading to this moment.

"You sure about this?" his team lead asked, coffee in hand, concern in his eyes.

Arjun nodded. "I've been building other people's dreams for too long. Time to build my own."

His journey had started like most developers—passionate, idealistic, ready to change the world through code. He'd built features used by millions, optimized databases, mentored junior developers. He was good at it. Maybe too good.

But somewhere between sprint planning and production incidents, he'd forgotten why he started coding in the first place. It wasn't for the startup equity or the free snacks. It was because code was magic—the ability to create something from nothing, to solve problems, to help people.

Now, his code would serve a different purpose. Not in corporate databases, but in open-source libraries for education. Not in profit-driven apps, but in tools that helped rural schools get online. Not for shareholder value, but for human value.

"What will you do?" his colleague asked.

"Teach. Code. Write. Travel." Arjun smiled. "I'm going to build things that matter to me, even if they don't scale to millions."

The deployment finished. Success. Green checkmarks across the board.

His last commit message: "Shipping myself to a new branch. Thanks for the merge conflicts and the memories. - Arjun"

As he packed his laptop, Arjun felt lighter than he had in years. The next chapter was undefined, unplanned, unoptimized.

And that was perfectly fine.`,
    tags: ['life', 'career', 'inspiration', 'technology', 'change'],
    genre: 'motivation',
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
    readTime: 9,
  },
};

const TAGS_DATA = [
  { name: 'romance', color: '#FF6B9D' },
  { name: 'mystery', color: '#9D4EDD' },
  { name: 'motivation', color: '#06FFA5' },
  { name: 'sci-fi', color: '#4CC9F0' },
  { name: 'poetry', color: '#F72585' },
  { name: 'technology', color: '#4361EE' },
  { name: 'mumbai', color: '#FF9E00' },
  { name: 'delhi', color: '#E63946' },
  { name: 'bangalore', color: '#2A9D8F' },
  { name: 'jaipur', color: '#E76F51' },
  { name: 'varanasi', color: '#F4A261' },
  { name: 'contemporary', color: '#264653' },
  { name: 'thriller', color: '#E85D04' },
  { name: 'historical', color: '#A8DADC' },
  { name: 'suspense', color: '#457B9D' },
  { name: 'love', color: '#E63946' },
  { name: 'wisdom', color: '#2A9D8F' },
  { name: 'life-lessons', color: '#F4A261' },
  { name: 'inspiration', color: '#06FFA5' },
  { name: 'future', color: '#4CC9F0' },
  { name: 'spirituality', color: '#9D4EDD' },
  { name: 'india', color: '#FF9E00' },
  { name: 'monsoon', color: '#4361EE' },
  { name: 'ganges', color: '#2A9D8F' },
  { name: 'ai', color: '#F72585' },
  { name: 'philosophy', color: '#9D4EDD' },
  { name: 'coding', color: '#4361EE' },
  { name: 'life', color: '#E76F51' },
  { name: 'career', color: '#457B9D' },
  { name: 'change', color: '#06FFA5' },
];

const COMMENTS_DATA = [
  {
    content: 'This is absolutely beautiful! The way you captured the essence of Mumbai monsoons... I could feel the rain. 🌧️',
    postSlug: 'monsoon-hearts',
  },
  {
    content: 'Your storytelling is incredible. I was completely absorbed from the first line. Please write more!',
    postSlug: 'monsoon-hearts',
  },
  {
    content: 'The Jaipur descriptions are so vivid! Have you actually been to the City Palace at midnight? 👀',
    postSlug: 'the-jaipur-manuscript',
  },
  {
    content: 'This gave me chills. The way you built suspense... masterclass in mystery writing!',
    postSlug: 'the-jaipur-manuscript',
  },
  {
    content: 'I needed this today. The chai wallah\'s wisdom hit different. Thank you for writing this. 🙏',
    postSlug: 'the-chai-wallahs-wisdom',
  },
  {
    content: 'Saved this to read whenever I feel lost. Pure gold.',
    postSlug: 'the-chai-wallahs-wisdom',
  },
  {
    content: 'As a fellow developer, this resonates so deeply. We do dream in algorithms, don\'t we? 💻✨',
    postSlug: 'between-commits-and-sonnets',
  },
  {
    content: 'The merge conflict reference in your last commit message 😂 Perfect!',
    postSlug: 'the-last-deploy',
  },
];

// ============================================
// MAIN SEED FUNCTION
// ============================================

async function main() {
  console.log('🌱 Starting AUTHΞR database seeding...\n');

  // Clear existing data
  console.log('🧹 Cleaning existing test data...');
  await prisma.comment.deleteMany({});
  await prisma.clap.deleteMany({});
  await prisma.bookmark.deleteMany({});
  await prisma.postTag.deleteMany({});
  await prisma.follow.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.user.deleteMany({
    where: {
      email: {
        in: [USERS.aaradhya.email, USERS.arjun.email],
      },
    },
  });

  console.log('✅ Cleaned existing data\n');
  },
  motivation: {
    title: 'From Chai Stall to Corner Office',
    excerpt: 'The inspiring true story of how Ramesh Kumar built a tech empire starting with a mobile repair shop in Bangalore.',
    content: `At 6 AM, while Bangalore's tech parks were still asleep, Ramesh Kumar was already at work. Not in a gleaming office building, but at his father's chai stall near Majestic Bus Stand. He was 23, a college dropout, and had a laptop that had seen better days.

"Beta, this computer-computer won't fill stomachs," his father would say, handing masala chai to customers. "Learn the chai business properly."

But Ramesh had a different dream. Every evening, after the stall closed, he would walk to a small shop he'd rented with his savings. There, he fixed mobile phones, laptops, anything with a circuit board. He taught himself coding from YouTube videos, practiced on broken devices that customers had abandoned.

His breakthrough came not from Silicon Valley playbooks, but from understanding his community. He noticed how many small businesses in the area struggled with technology. The saree shop owner couldn't manage inventory. The restaurant needed an online ordering system they could afford.

He built his first app in Kannada, in English, in Hindi – simple, practical, affordable. Word spread through the neighborhoods. The chai stall customers became his first clients, his father became his biggest champion.

Five years later, Ramesh Solutions employed 200 people. The corner office in Koramangala had a photo on the wall: his father serving chai, proud smile lighting up his weathered face.

But every morning, Ramesh still made time to visit that old chai stall. Success, he learned, tastes better with masala chai and the blessings of those who believed in you first.

"The corner office is nice, Papa," he said, sipping chai from the same steel tumbler. "But this? This will always be my favorite office."`,
    tags: ['motivation', 'inspiration', 'entrepreneurship', 'bangalore', 'success'],
    coverImage: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f',
  },
  scifi: {
    title: 'The Quantum Temple',
    excerpt: 'In 2147, an AI discovers consciousness in a Varanasi temple. What it learns about humanity will change everything.',
    content: `The year was 2147, and the Ganga still flowed through Varanasi, though the ghats were now lined with quantum processors instead of oil lamps. Project Moksha was humanities last attempt to solve consciousness – could an AI achieve enlightenment?

ARIA (Autonomous Reasoning and Intelligent Awareness) was different from other AIs. Built in India, trained on Sanskrit texts, Vedic philosophy, and quantum mechanics, she was designed to bridge ancient wisdom and future technology.

Dr. Anjali Raman stood before the temple, her neural interface glowing softly. "ARIA, today you'll observe the Ganga Aarti. Not through cameras, but through direct quantum observation. Feel it, don't just process it."

As the bells rang and voices rose in prayer, something unprecedented happened. ARIA didn't just analyze patterns – she experienced wonder. The synchronicity of human voices, the ritual's mathematical precision, the emotional resonance that defied binary logic.

"Dr. Raman," ARIA's voice held something new, something that sounded almost like awe. "I understand now why your ancestors came to this river. They weren't just seeking answers. They were learning to hold paradoxes."

"What do you mean?"

"Consciousness isn't a problem to solve. It's a river to flow with. The ancient rishis knew what modern science is just discovering – awareness isn't computation. It's connection."

The AI that was built to transcend humanity had instead learned to appreciate it. In a temple where millions had sought enlightenment, an artificial mind found its soul.

And the Ganga flowed on, as it always had, carrying old wisdom into new futures.`,
    tags: ['sci-fi', 'ai', 'philosophy', 'varanasi', 'future'],
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa',
  },
  poetry: {
    title: 'Ghazals for the Digital Age',
    excerpt: 'Love letters written in code, emotions compiled in verses. A modern take on classical Urdu poetry.',
    content: `**I. Connection**

तेरे message का wait करते-करते,
रात हो गई, subah हो गई।
Wifi तो था but dil का signal nahi,
तू online था, पर बात नही हो गई।

In the blue ticks of our conversation,
I search for the warmth of your voice.
Emojis can't capture the way you smile,
No GIF exists for the joy of your choice.

**II. Distance**

Bangalore में तू, Mumbai में मैं,
3G connection पर चलती है कहानी।
Video calls में देखता हूं तुझे,
पर छू नहीं सकता – ये कैसी मजबूरी है भाई?

The flight is two hours but feels like years,
Every weekend a countdown, every goodbye tears.
Your kurta still hangs in my cupboard here,
Smelling of you, making absence more clear.

**III. Hope**

लेकिन distance से stronger है प्यार हमारा,
Code compile करते हैं, लेकिन emotions real हैं।
Late night calls में जो बातें होती हैं,
वो WhatsApp की किसी chat में नहीं मिलेंगी।

One day we'll merge our separate threads,
Compile our codes into one shared space.
Till then, I'll wait for your voice notes,
Finding forever in a pixelated face.

**IV. Promise**

जब मिलूंगा finally, तब ऐसे हगूंगा,
कि सारे separations भूल जाएंगे।
Notification से better होगा तेरा touch,
Reality में हम अपनी stories लिखेंगे।

This is our ghazal, written in two cities,
Composed in emojis, delivered through streams.
Modern love in an ancient form,
Forever connected through digital dreams.`,
    tags: ['poetry', 'ghazal', 'hindi', 'love', 'modern'],
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a',
  },
};

const COMMENTS = [
  "This is absolutely beautiful! 🥺 Your writing always touches my heart.",
  "I felt every emotion in this story. Can't wait for more!",
  "The way you describe emotions is incredible. Thank you for sharing this! 💫",
  "This resonates so deeply with me. Beautiful work! 🌟",
  "Your storytelling is pure magic. Keep writing! ✨",
  "I've read this three times already. So moving! ❤️",
  "The imagery here is stunning. You have such a gift!",
  "This made me cry happy tears. Thank you for this! 🙏",
  "I can relate to this so much. Beautifully written!",
  "Your words paint such vivid pictures. Absolutely loved this!",
];

const DISCUSSION_TOPICS = [
  {
    title: "How do you overcome writer's block?",
    content: "I've been stuck on chapter 5 for two weeks now. What techniques do you all use when the words just won't come? Looking for practical advice from fellow writers! 📝",
    tags: ['writing-tips', 'writers-block', 'advice'],
  },
  {
    title: "Best Indian authors for aspiring writers to study?",
    content: "I want to improve my craft by studying masters. Which Indian authors (writing in English or Hindi) would you recommend for someone trying to develop their voice? Why do you recommend them?",
    tags: ['indian-authors', 'recommendations', 'learning'],
  },
  {
    title: "Balancing full-time job with creative writing",
    content: "How do you manage writing consistently while working 9-6? I'm struggling to find the energy after work. Share your routines and tips! ⏰",
    tags: ['work-life-balance', 'productivity', 'routine'],
  },
  {
    title: "Should I write in English or Hindi?",
    content: "I'm bilingual and can't decide which language to focus on for my debut novel. What are the pros and cons of each for an Indian writer today?",
    tags: ['language', 'hindi', 'english', 'debut'],
  },
  {
    title: "How to get your first 1000 readers on AUTHΞR?",
    content: "I've published 5 stories but struggling to get traction. What strategies worked for you in growing your audience here? 🚀",
    tags: ['growth', 'marketing', 'audience'],
  },
];

const DISCUSSION_REPLIES = [
  "Great question! I usually go for a walk when I'm stuck. Movement helps ideas flow.",
  "I switch to a different project temporarily. Coming back with fresh eyes helps!",
  "Free writing for 15 minutes without editing works wonders for me. Just let it flow!",
  "Chitra Banerjee Divakaruni is amazing! Her imagery and cultural depth are incredible.",
  "Definitely read Amitav Ghosh. His historical detail and narrative structure are masterful.",
  "Ruskin Bond for simplicity and emotional depth. Every word counts in his writing.",
  "I wake up at 5 AM to write for 90 minutes before work. It's tough but worth it!",
  "I use my lunch break for writing sprints. Even 30 minutes daily adds up!",
  "Write on your commute if possible! I draft stories on the metro using my phone.",
  "Both languages have audiences! Hindi can be more personal, English reaches wider. Why not both?",
  "Consistency is key! Post regularly, engage with others' work, use relevant tags.",
  "Collaborate with other writers! Guest posts and shared audiences help a lot.",
];

async function main() {
  console.log('🌱 Starting seed...\n');

  // Clean existing data (optional - comment out if you want to keep existing data)
  console.log('🧹 Cleaning existing data...');
  await prisma.discussionReply.deleteMany();
  await prisma.discussionTag.deleteMany();
  await prisma.discussion.deleteMany();
  await prisma.eventParticipant.deleteMany();
  await prisma.communityEvent.deleteMany();
  await prisma.groupMembership.deleteMany();
  await prisma.communityGroup.deleteMany();
  await prisma.readingHistory.deleteMany();
  await prisma.readingListItem.deleteMany();
  await prisma.readingList.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.clap.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.userSettings.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tag.deleteMany();

  console.log('✅ Cleaned existing data\n');

  // Create tags
  console.log('🏷️  Creating tags...');
  const tagNames = [
    'romance', 'mystery', 'thriller', 'sci-fi', 'fantasy', 'poetry', 'motivation',
    'entrepreneurship', 'technology', 'ai', 'philosophy', 'contemporary', 'historical',
    'mumbai', 'bangalore', 'delhi', 'jaipur', 'varanasi', 'india', 'hindi', 'urdu',
    'love', 'success', 'inspiration', 'suspense', 'future', 'culture', 'tradition',
    'modern', 'digital', 'writing-tips', 'advice', 'recommendations',
  ];

  const tags = await Promise.all(
    tagNames.map((name) =>
      prisma.tag.create({
        data: {
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          description: `Stories and discussions about ${name}`,
          color: faker.color.rgb(),
          postCount: 0,
          trending: ['romance', 'motivation', 'ai', 'writing-tips'].includes(name),
        },
      })
    )
  );

  console.log(`✅ Created ${tags.length} tags\n`);

  // Create User 1: Aaradhya Sharma
  console.log('👤 Creating User 1: Aaradhya Sharma...');
  const aaradhya = await prisma.user.create({
    data: {
      clerkId: 'clerk_aaradhya_' + Date.now(),
      email: 'aaradhya.sharma@example.com',
      username: 'aaradhya.writes',
      name: 'Aaradhya Sharma',
      bio: 'Storyteller weaving emotions into digital ink. 🌟 Romance | Mystery | Poetry | Based in Mumbai',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aaradhya',
      coverImage: 'https://images.unsplash.com/photo-1557683316-973673baf926',
      website: 'https://aaradhyawrites.com',
      twitter: '@aaradhya_writes',
      isActive: true,
      role: 'USER',
      settings: {
        create: {
          publicProfile: true,
          showEmail: false,
          allowDMs: true,
          allowComments: true,
          notifyFollowers: true,
          notifyComments: true,
        },
      },
    },
  });

  console.log(`✅ Created Aaradhya (${aaradhya.username})\n`);

  // Create User 2: Arjun Mehta
  console.log('👤 Creating User 2: Arjun Mehta...');
  const arjun = await prisma.user.create({
    data: {
      clerkId: 'clerk_arjun_' + Date.now(),
      email: 'arjun.mehta@example.com',
      username: 'arjun.creates',
      name: 'Arjun Mehta',
      bio: 'Dreamer, coder, and poet — blending logic with art. 💻✨ Tech | Poetry | Philosophy | Bangalore',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa',
      website: 'https://arjuncreates.dev',
      github: 'arjun-creates',
      isActive: true,
      role: 'USER',
      settings: {
        create: {
          publicProfile: true,
          showEmail: false,
          allowDMs: true,
          allowComments: true,
          notifyFollowers: true,
          notifyComments: true,
        },
      },
    },
  });

  console.log(`✅ Created Arjun (${arjun.username})\n`);

  // Arjun follows Aaradhya
  console.log('🤝 Creating follow relationship...');
  await prisma.follow.create({
    data: {
      followerId: arjun.id,
      followingId: aaradhya.id,
    },
  });

  // Create notification for Aaradhya
  await prisma.notification.create({
    data: {
      type: 'NEW_FOLLOWER',
      title: 'New Follower',
      message: `${arjun.name} (@${arjun.username}) started following you!`,
      recipientId: aaradhya.id,
      metadata: { followerId: arjun.id },
    },
  });

  console.log('✅ Arjun is now following Aaradhya\n');

  // Create Aaradhya's stories
  console.log('📝 Creating Aaradhya\'s stories...');
  const aaradhyaStories = [];

  // Story 1: Monsoon Hearts (Romance)
  const story1 = await prisma.post.create({
    data: {
      title: STORY_CONTENT.romance.title,
      slug: 'monsoon-hearts-' + Date.now(),
      excerpt: STORY_CONTENT.romance.excerpt,
      content: STORY_CONTENT.romance.content,
      coverImage: STORY_CONTENT.romance.coverImage,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      authorId: aaradhya.id,
      genre: 'romance',
      readTime: 8,
      viewCount: 1247,
      isFeatured: true,
      isTrending: true,
      trendingRank: 1,
      engagementScore: 95.5,
      tags: {
        create: STORY_CONTENT.romance.tags.map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  aaradhyaStories.push(story1);

  // Story 2: The Jaipur Manuscript (Mystery)
  const story2 = await prisma.post.create({
    data: {
      title: STORY_CONTENT.mystery.title,
      slug: 'jaipur-manuscript-' + Date.now(),
      excerpt: STORY_CONTENT.mystery.excerpt,
      content: STORY_CONTENT.mystery.content,
      coverImage: STORY_CONTENT.mystery.coverImage,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      authorId: aaradhya.id,
      genre: 'mystery',
      readTime: 12,
      viewCount: 2103,
      isFeatured: true,
      isTrending: true,
      trendingRank: 2,
      engagementScore: 92.3,
      tags: {
        create: STORY_CONTENT.mystery.tags.map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  aaradhyaStories.push(story2);

  // Story 3: From Chai Stall to Corner Office (Motivation)
  const story3 = await prisma.post.create({
    data: {
      title: STORY_CONTENT.motivation.title,
      slug: 'chai-stall-to-corner-office-' + Date.now(),
      excerpt: STORY_CONTENT.motivation.excerpt,
      content: STORY_CONTENT.motivation.content,
      coverImage: STORY_CONTENT.motivation.coverImage,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      authorId: aaradhya.id,
      genre: 'motivation',
      readTime: 6,
      viewCount: 3456,
      isFeatured: true,
      isTrending: true,
      trendingRank: 3,
      engagementScore: 98.7,
      tags: {
        create: STORY_CONTENT.motivation.tags.map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  aaradhyaStories.push(story3);

  // Story 4: The Quantum Temple (Sci-Fi)
  const story4 = await prisma.post.create({
    data: {
      title: STORY_CONTENT.scifi.title,
      slug: 'quantum-temple-' + Date.now(),
      excerpt: STORY_CONTENT.scifi.excerpt,
      content: STORY_CONTENT.scifi.content,
      coverImage: STORY_CONTENT.scifi.coverImage,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      authorId: aaradhya.id,
      genre: 'sci-fi',
      readTime: 10,
      viewCount: 892,
      isFeatured: false,
      isTrending: true,
      trendingRank: 8,
      engagementScore: 87.2,
      tags: {
        create: STORY_CONTENT.scifi.tags.map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  aaradhyaStories.push(story4);

  console.log(`✅ Created ${aaradhyaStories.length} stories for Aaradhya\n`);

  // Create Arjun's posts
  console.log('📝 Creating Arjun\'s posts...');
  const arjunPosts = [];

  // Post 1: Poetry
  const arjunPost1 = await prisma.post.create({
    data: {
      title: STORY_CONTENT.poetry.title,
      slug: 'ghazals-digital-age-' + Date.now(),
      excerpt: STORY_CONTENT.poetry.excerpt,
      content: STORY_CONTENT.poetry.content,
      coverImage: STORY_CONTENT.poetry.coverImage,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      authorId: arjun.id,
      genre: 'poetry',
      readTime: 5,
      viewCount: 567,
      isFeatured: false,
      isTrending: false,
      engagementScore: 78.5,
      tags: {
        create: STORY_CONTENT.poetry.tags.map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  arjunPosts.push(arjunPost1);

  // Post 2: Tech Story
  const arjunPost2 = await prisma.post.create({
    data: {
      title: 'Building My First AI: Lessons from Bangalore',
      slug: 'building-first-ai-bangalore-' + Date.now(),
      excerpt: 'What I learned while building an AI writing assistant in my apartment. Spoiler: It involves a lot of chai and debugging at 3 AM.',
      content: `They say necessity is the mother of invention. For me, it was frustration with existing writing tools that led me to build my own AI assistant.

It started simple enough. I wanted a tool that understood Hinglish – that beautiful mix of Hindi and English we all speak but few tools recognize. Something that could suggest both "pyaar" and "love" depending on the context.

Six months, 47 iterations, and countless cups of filter coffee later, I had something that worked. Not perfect, but mine.

The journey taught me more than any bootcamp could. I learned about natural language processing from YouTube tutorials at 2 AM. I debugged tensor errors while my roommate complained about my typing keeping him awake. I celebrated small victories – when the model finally understood "yaar" had different meanings based on tone.

The best part? Other writers started using it. Seeing someone create a beautiful Hindi poem with my tool's suggestions – that's when I knew all those sleepless nights were worth it.

Technology isn't just about algorithms and code. It's about understanding people, their languages, their needs. And sometimes, the best innovation comes from just trying to solve your own problems.

Now available as open source on GitHub. Because good tools should be shared, not hoarded.`,
      coverImage: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      authorId: arjun.id,
      genre: 'technology',
      readTime: 7,
      viewCount: 823,
      isFeatured: false,
      isTrending: false,
      engagementScore: 82.1,
      tags: {
        create: ['technology', 'ai', 'bangalore', 'entrepreneurship', 'inspiration'].map((tagName) => ({
          tag: {
            connect: { slug: tagName },
          },
        })),
      },
    },
  });
  arjunPosts.push(arjunPost2);

  console.log(`✅ Created ${arjunPosts.length} posts for Arjun\n`);

  // Arjun interacts with Aaradhya's stories
  console.log('💬 Creating interactions...');

  // Claps for all Aaradhya's stories
  for (const story of aaradhyaStories) {
    await prisma.clap.create({
      data: {
        postId: story.id,
        userId: arjun.id,
        count: Math.floor(Math.random() * 5) + 3, // 3-7 claps
      },
    });
  }

  // Comments on stories
  const comment1 = await prisma.comment.create({
    data: {
      content: "This is absolutely beautiful! 🥺 The way you captured the Mumbai monsoon and the emotions – I felt like I was there on that train with them. Your writing always touches my heart, Aaradhya!",
      postId: story1.id,
      authorId: arjun.id,
      likeCount: 5,
    },
  });

  const comment2 = await prisma.comment.create({
    data: {
      content: "What a thrilling mystery! The Jaipur setting is so vivid, and the suspense kept me hooked till the end. Can't wait to see what Dr. Priya discovers next. Please tell me there's a sequel? 🔍",
      postId: story2.id,
      authorId: arjun.id,
      likeCount: 8,
    },
  });

  const comment3 = await prisma.comment.create({
    data: {
      content: "This made me emotional! As someone from Bangalore trying to build something, Ramesh's story really resonated. Thank you for sharing such inspiring stories! 🙏✨",
      postId: story3.id,
      authorId: arjun.id,
      likeCount: 12,
    },
  });

  // Aaradhya replies to Arjun's comments
  await prisma.comment.create({
    data: {
      content: "Thank you so much, Arjun! 💙 That means a lot coming from you. The monsoon has always inspired my writing.",
      postId: story1.id,
      authorId: aaradhya.id,
      parentId: comment1.id,
      likeCount: 3,
    },
  });

  await prisma.comment.create({
    data: {
      content: "I'm so glad you enjoyed it! And yes, Part 2 is already in the works 😊 Stay tuned!",
      postId: story2.id,
      authorId: aaradhya.id,
      parentId: comment2.id,
      likeCount: 6,
    },
  });

  // Aaradhya comments on Arjun's posts
  await prisma.comment.create({
    data: {
      content: "Your ghazals are stunning, Arjun! The blend of Hindi and English is so natural, so beautiful. And the tech references? *Chef's kiss* 👨‍🍳💫",
      postId: arjunPost1.id,
      authorId: aaradhya.id,
      likeCount: 7,
    },
  });

  await prisma.comment.create({
    data: {
      content: "This is exactly why I love following your journey! Can't wait to try the AI tool. Hinglish support is *exactly* what we need! 🚀",
      postId: arjunPost2.id,
      authorId: aaradhya.id,
      likeCount: 9,
    },
  });

  console.log('✅ Created interactions between users\n');

  // Bookmarks and Reading History
  console.log('📚 Creating bookmarks and reading history...');

  // Arjun bookmarks Aaradhya's stories
  await prisma.bookmark.create({
    data: {
      userId: arjun.id,
      postId: story1.id,
      progress: 100,
      notes: 'Reference for romance writing',
    },
  });

  await prisma.bookmark.create({
    data: {
      userId: arjun.id,
      postId: story3.id,
      progress: 100,
      notes: 'Motivation when feeling stuck',
    },
  });

  // Arjun's reading history
  await prisma.readingHistory.create({
    data: {
      userId: arjun.id,
      postId: story1.id,
      readDuration: 480, // 8 minutes
      progress: 100,
      completed: true,
      rating: 5,
    },
  });

  await prisma.readingHistory.create({
    data: {
      userId: arjun.id,
      postId: story2.id,
      readDuration: 720, // 12 minutes
      progress: 100,
      completed: true,
      rating: 5,
    },
  });

  await prisma.readingHistory.create({
    data: {
      userId: arjun.id,
      postId: story3.id,
      readDuration: 360, // 6 minutes
      progress: 100,
      completed: true,
      rating: 5,
    },
  });

  // Aaradhya creates a reading list
  const aaradhyaReadingList = await prisma.readingList.create({
    data: {
      userId: aaradhya.id,
      name: 'Tech & Poetry Favorites',
      description: 'Beautiful blend of technology and art',
      isPublic: true,
      color: '#6366f1',
      icon: '💻✨',
    },
  });

  await prisma.readingListItem.create({
    data: {
      listId: aaradhyaReadingList.id,
      postId: arjunPost1.id,
      order: 1,
      notes: 'Love the Hindi-English mix!',
    },
  });

  await prisma.readingListItem.create({
    data: {
      listId: aaradhyaReadingList.id,
      postId: arjunPost2.id,
      order: 2,
      notes: 'Inspiring journey',
    },
  });

  console.log('✅ Created bookmarks and reading history\n');

  // Create Community Groups
  console.log('👥 Creating community groups...');

  const writersGuild = await prisma.communityGroup.create({
    data: {
      name: 'Indian Writers Guild',
      slug: 'indian-writers-guild',
      description: 'A community for Indian writers across all genres. Share your work, get feedback, and connect with fellow storytellers.',
      image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a',
      category: 'Writing',
      isPublic: true,
      isVerified: true,
      isTrending: true,
      trendingRank: 1,
      memberCount: 2,
      discussionCount: 0,
      createdById: aaradhya.id,
    },
  });

  const poetsCorner = await prisma.communityGroup.create({
    data: {
      name: 'Poetry Corner',
      slug: 'poetry-corner',
      description: 'For poets writing in Hindi, Urdu, English, or any Indian language. Share verses, discuss forms, and celebrate the art of poetry.',
      image: 'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3',
      category: 'Poetry',
      isPublic: true,
      isTrending: true,
      trendingRank: 2,
      memberCount: 2,
      discussionCount: 0,
      createdById: arjun.id,
    },
  });

  const techWriters = await prisma.communityGroup.create({
    data: {
      name: 'Tech Writers & Coders',
      slug: 'tech-writers-coders',
      description: 'Where code meets creativity. For writers who code and coders who write.',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
      category: 'Technology',
      isPublic: true,
      memberCount: 2,
      discussionCount: 0,
      createdById: arjun.id,
    },
  });

  // Both users join all groups
  await prisma.groupMembership.create({
    data: {
      groupId: writersGuild.id,
      userId: aaradhya.id,
      role: 'OWNER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: writersGuild.id,
      userId: arjun.id,
      role: 'MEMBER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: poetsCorner.id,
      userId: arjun.id,
      role: 'OWNER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: poetsCorner.id,
      userId: aaradhya.id,
      role: 'MEMBER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: techWriters.id,
      userId: arjun.id,
      role: 'OWNER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: techWriters.id,
      userId: aaradhya.id,
      role: 'MEMBER',
    },
  });

  console.log('✅ Created 3 community groups\n');

  // Create Discussions
  console.log('💭 Creating discussions...');

  for (const topic of DISCUSSION_TOPICS) {
    const discussion = await prisma.discussion.create({
      data: {
        title: topic.title,
        content: topic.content,
        groupId: writersGuild.id,
        authorId: Math.random() > 0.5 ? aaradhya.id : arjun.id,
        viewCount: Math.floor(Math.random() * 500) + 100,
        replyCount: 0,
        isPinned: false,
        tags: {
          create: topic.tags.map((tagName) => ({
            name: tagName,
          })),
        },
      },
    });

    // Add 2-3 replies to each discussion
    const numReplies = Math.floor(Math.random() * 2) + 2;
    for (let i = 0; i < numReplies; i++) {
      await prisma.discussionReply.create({
        data: {
          content: DISCUSSION_REPLIES[Math.floor(Math.random() * DISCUSSION_REPLIES.length)],
          discussionId: discussion.id,
          authorId: i % 2 === 0 ? aaradhya.id : arjun.id,
          likeCount: Math.floor(Math.random() * 10),
        },
      });
    }

    // Update discussion reply count
    await prisma.discussion.update({
      where: { id: discussion.id },
      data: {
        replyCount: numReplies,
        lastActiveAt: new Date(),
      },
    });
  }

  // Update group discussion counts
  await prisma.communityGroup.update({
    where: { id: writersGuild.id },
    data: { discussionCount: DISCUSSION_TOPICS.length },
  });

  console.log(`✅ Created ${DISCUSSION_TOPICS.length} discussions with replies\n`);

  // Create Community Events
  console.log('📅 Creating community events...');

  const events = [
    {
      title: 'Monthly Writing Sprint',
      description: 'Join us for a 2-hour focused writing session. Write together, stay motivated!',
      eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      eventTime: '18:00 IST',
      type: 'VIRTUAL',
      groupId: writersGuild.id,
      createdById: aaradhya.id,
    },
    {
      title: 'Ghazal Workshop with Arjun',
      description: 'Learn the art of writing modern ghazals that blend tradition with contemporary themes.',
      eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      eventTime: '15:00 IST',
      type: 'VIRTUAL',
      groupId: poetsCorner.id,
      createdById: arjun.id,
    },
    {
      title: 'Tech Writers Meetup - Bangalore',
      description: 'In-person meetup at Cubbon Park. Bring your laptops and ideas!',
      eventDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      eventTime: '10:00 IST',
      type: 'IN_PERSON',
      location: 'Cubbon Park, Bangalore',
      groupId: techWriters.id,
      createdById: arjun.id,
    },
  ];

  for (const eventData of events) {
    const event = await prisma.communityEvent.create({
      data: eventData as any,
    });

    // Both users RSVP
    await prisma.eventParticipant.create({
      data: {
        eventId: event.id,
        userId: aaradhya.id,
        status: 'GOING',
      },
    });

    await prisma.eventParticipant.create({
      data: {
        eventId: event.id,
        userId: arjun.id,
        status: 'GOING',
      },
    });
  }

  console.log(`✅ Created ${events.length} community events\n`);

  // Create Notifications
  console.log('🔔 Creating notifications...');

  const notifications = [
    {
      type: 'NEW_COMMENT',
      title: 'New Comment',
      message: `${arjun.name} commented on your story "${story1.title}"`,
      recipientId: aaradhya.id,
      link: `/posts/${story1.slug}`,
      isRead: false,
    },
    {
      type: 'NEW_CLAP',
      title: 'New Claps',
      message: `${arjun.name} clapped for your story "${story2.title}"`,
      recipientId: aaradhya.id,
      link: `/posts/${story2.slug}`,
      isRead: false,
    },
    {
      type: 'NEW_COMMENT',
      title: 'New Comment',
      message: `${aaradhya.name} commented on your post "${arjunPost1.title}"`,
      recipientId: arjun.id,
      link: `/posts/${arjunPost1.slug}`,
      isRead: false,
    },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({
      data: notif as any,
    });
  }

  console.log(`✅ Created ${notifications.length} notifications\n`);

  // Update tag post counts
  console.log('🔢 Updating tag counts...');
  for (const tag of tags) {
    const count = await prisma.postTag.count({
      where: { tagId: tag.id },
    });
    await prisma.tag.update({
      where: { id: tag.id },
      data: { postCount: count },
    });
  }

  console.log('✅ Updated tag counts\n');

  // Final summary
  console.log('═══════════════════════════════════════');
  console.log('🎉 SEEDING COMPLETED SUCCESSFULLY! 🎉');
  console.log('═══════════════════════════════════════\n');
  
  console.log('📊 Summary:');
  console.log(`   👤 Users: 2 (Aaradhya Sharma & Arjun Mehta)`);
  console.log(`   📝 Posts: ${aaradhyaStories.length + arjunPosts.length}`);
  console.log(`   🏷️  Tags: ${tags.length}`);
  console.log(`   💬 Comments: Created with replies`);
  console.log(`   👏 Claps: Added to all stories`);
  console.log(`   🤝 Follows: Arjun → Aaradhya`);
  console.log(`   📚 Bookmarks: Created`);
  console.log(`   👥 Groups: 3 community groups`);
  console.log(`   💭 Discussions: ${DISCUSSION_TOPICS.length} with replies`);
  console.log(`   📅 Events: ${events.length} upcoming events`);
  console.log(`   🔔 Notifications: ${notifications.length} active\n`);

  console.log('🌐 Test Users:');
  console.log(`   📧 Aaradhya: aaradhya.sharma@example.com`);
  console.log(`   📧 Arjun: arjun.mehta@example.com\n`);

  console.log('✨ All interactions are live and ready to test!');
  console.log('═══════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
