// Conrad's Google Sheet of recommendations is the source of truth. A place that is not in the sheet does not belong here.
// "tip" is the sheet's "What to get there" and "note" is the note to Willa. cash:true means the gift is handed over in cash, with no Venmo request.
window.GIFT = {
  from: "Conrad",
  to: "Willa",
  // The onboarding, one line per screen.
  welcome: [
    "Merry xmas Willa!",
    "We put together a couple of our favorite spots in NYC for you to explore when you move.",
    "We called it Willa World",
    "Each spot has a special gift from a different friend.",
    "Enjoy the big apple, we love you so much!!!"
  ],
  finale: "You found every single one. It's officially your city now. I can't wait for you to show me around."
};
// Who the gifts are from. In each place below, from:"conrad" picks one of these.
// Add a person by adding a line. Without a venmo name, the request goes to Conrad.
// "photo" is a file in the photos folder, shown with every gift from that person.
// "face" is a close-up of the same photo for the small round picture on the map.
window.GIVERS = {
  conrad:  { name:"Conrad", venmo:true, photo:"from-conrad.jpg", face:"from-conrad-face.jpg" },
  parents: { name:"Mom and Dad", venmo:true, photo:"from-parents.jpg", face:"from-parents-face.jpg" },
  mom:     { name:"Mom", venmo:true, photo:"from-mom.jpg", face:"from-mom-face.jpg" },
  emma:    { name:"Emma", venmo:true, photo:"from-emma.jpg", face:"from-emma-face.jpg" },
  laurel:  { name:"Laurel", venmo:true, photo:"from-laurel.jpg", face:"from-laurel-face.jpg" },
  // Cole sent a different picture for each place.
  cole:    { name:"Cole", venmo:true, photo:"from-cole.jpg", face:"from-cole-face.jpg" },
  colecostume: { name:"Cole", venmo:true, photo:"from-colecostume.jpg", face:"from-colecostume-face.jpg" },
  kendall: { name:"Kendall", venmo:true, photo:"from-kendall.jpg", face:"from-kendall-face.jpg" },
  bianca:  { name:"Bianca", venmo:true, photo:"from-bianca.jpg", face:"from-bianca-face.jpg" },
  eve:     { name:"Eve", venmo:true, photo:"from-eve.jpg", face:"from-eve-face.jpg" },
  ryan:    { name:"Ryan", venmo:true, photo:"from-ryan.jpg", face:"from-ryan-face.jpg" },
  ananda:  { name:"Ananda", venmo:true, photo:"from-ananda.jpg", face:"from-ananda-face.jpg" },
  dad:     { name:"Dad", venmo:true, photo:"from-dad.jpg", face:"from-dad-face.jpg" },
  cloe:    { name:"Cloe", venmo:true, photo:"from-cloe.jpg", face:"from-cloe-face.jpg" }
};
// far:true is for places away from downtown.
window.PLACES = [
  { id:"chaotic", peek:[-0.36,-0.32], short:"Chaotic Good", name:"Chaotic Good Cafe", kind:"Board game cafe", lat:40.78640, lng:-73.97635, address:"200 W 84th St", far:true, amount:10, from:"emma", color:"#ffe08a",
    hours:["8am to 10pm", "8am to 10pm", "8am to 10pm", "8am to 10pm", "8am to 11pm", "9am to 11pm", "9am to 10pm"],
    what:"A cozy Upper West Side coffee shop with shelves and shelves of board games.", tip:"Coffee!",
    note:"This is such a cozy cafe where you can also pay to use their extensive collection of board games! It's super close to my apartment so we could definitely spend a winter afternoon here :)" },
  { id:"serendipity", peek:[-0.38,-0.2], short:"Serendipity 3", name:"Serendipity 3", kind:"Dessert spot", lat:40.76186, lng:-73.96490, address:"225 E 60th St", far:true, amount:15, from:"laurel", color:"#ffc4d6",
    hours:["10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to midnight", "10am to midnight", "10am to midnight"],
    what:"A New York dessert legend since 1954, and the cafe from the movie Serendipity.", tip:"Frozen hot chocolate",
    note:"You have to be a true NY tourist and watch the iconic 2000s romcom! Bring someone special to share with!" },
  { id:"partners", peek:[-0.36,-0.3], name:"Partners Coffee", kind:"Coffee shop", lat:40.71895, lng:-73.95643, address:"145 Bedford Ave", city:"Brooklyn, NY", far:true, amount:10, from:"colecostume", color:"#d9f0b8",
    hours:["7am to 6pm", "7am to 6pm", "7am to 6pm", "7am to 6pm", "7am to 6pm", "7am to 6pm", "7am to 6pm"],
    what:"A sunny corner cafe in Williamsburg from a Brooklyn coffee roaster.", tip:"A hot hot chocolate!",
    note:"Best hot chocolate I've had in a long long long time!!" },
  { id:"nicksons", peek:[0.36,-0.34], short:"Nick + Sons", name:"Nick + Sons Bakery", kind:"Bakery", lat:40.72335, lng:-73.95149, address:"892 Lorimer St", city:"Brooklyn, NY", far:true, amount:15, from:"cole", color:"#d8ccff",
    hours:["7:30am to 2pm", "7:30am to 2pm", "7:30am to 2pm", "7:30am to 2pm", "7:30am to 2pm", "7:30am to 2pm", "7:30am to 2pm"],
    what:"A Greenpoint bakery for croissants, sourdough and very good pastries.", tip:"Blueberry cinnamon roll AT A MINIMUM",
    note:"These are the best pastries I've pretty much ever had. The blueberry cinnamon roll in the park was serene" },
  { id:"burp", peek:[0.27,0.2], name:"Burp Castle", kind:"Whisper-only bar", lat:40.72824, lng:-73.98856, address:"41 E 7th St", amount:10, from:"kendall", color:"#ffd79a",
    hours:["5pm to midnight", "5pm to midnight", "5pm to midnight", "5pm to midnight", "5pm to 2am", "4pm to 2am", "4pm to midnight"],
    what:"A tiny monk-themed beer bar where you're only allowed to whisper.", tip:"Beer! (Or cider hehehe)",
    note:"This is a whisper only bar that plays Gregorian chants and has a funny beer medieval mural all over the walls - the bartender will indeed shush people if they are too loud, it's very silly and fun for a pint!" },
  { id:"tabetomo", peek:[-0.36,0.2], name:"TabeTomo", kind:"Ramen", lat:40.72674, lng:-73.98312, address:"131 Avenue A", amount:30, from:"bianca", color:"#ffc9a8",
    hours:["Noon to 9:30pm", "Noon to 9:30pm", "Noon to 9:30pm", "Noon to 9:30pm", "Noon to 10:30pm", "Noon to 1am", "Noon to 9:30pm"],
    what:"A cozy East Village ramen shop known for its rich pork broth and dipping noodles.", tip:"Ramen!",
    note:"Hi Willa!! I’m so excited for your New York adventure! Hope you eat great food, meet interesting people, and continue growing in your 20s!! Can’t wait to visit you and see you in your New York era!!" },
  { id:"esse", peek:[-0.38,0.2], name:"Esse Taco", kind:"Tacos", lat:40.71657, lng:-73.95899, address:"219 Bedford Ave", city:"Brooklyn, NY", far:true, amount:15, from:"eve", color:"#bdeed8",
    hours:["Noon to 9pm", "Noon to 9pm", "Noon to 9pm", "Noon to 10pm", "Noon to 10pm", "Noon to 10pm", "Noon to 9pm"],
    what:"A lively, standing-only taco counter in Williamsburg from the chef behind Cosme.", tip:"Tacooooos",
    note:"I've only been here once and it was soooo good! Need to try everything on the menu next time but the pork adobado taco was to die for. Yayyyy Willa in NY!!!" },
  { id:"cptavern", peek:[0.34,-0.2], name:"Central Park Tavern", kind:"Sports bar", lat:40.76729, lng:-73.98407, address:"327 W 57th St", far:true, amount:10, from:"ryan", color:"#c9ecc0",
    hours:["Noon to 2:30am", "Noon to 2:30am", "Noon to 2:30am", "Noon to 2:30am", "Noon to 2:30am", "11am to 2:30am", "11am to 2:30am"],
    what:"A sports bar near Columbus Circle, just south of Central Park.", tip:"Nachos and a beer",
    note:"One of my favorite places to watch soccer (and football) in the city. Always has a great vibe for games and is a good spot for a beer" },
  { id:"salvatoria", peek:[-0.38,-0.26], short:"Salvatoria", name:"Salvatoria Kitchen and Bar", kind:"Salvadoran", lat:40.76183, lng:-73.92523, address:"31-18 Broadway", city:"Astoria, NY", far:true, amount:10, from:"ryan", color:"#ffd3a6",
    hours:["4pm to 11pm", "4pm to 11pm", "4pm to 11pm", "4pm to 11pm", "4pm to 11:30pm", "Noon to midnight", "Noon to 9:30pm"],
    what:"A lively Salvadoran spot in Astoria, Queens, known for its pupusas.", tip:"Pupusas",
    note:"Been there once and ate so muchhhh. It's an El Salvadoran place in Astoria that makes really good pupusas. If you want to go, I'll come meet you haha. Can't wait for you to be in NYC!" },
  { id:"popup", peek:[0.36,-0.3], name:"PopUp Bagels", kind:"Bagels", lat:40.76095, lng:-73.96903, address:"139 E 57th St", far:true, amount:10, from:"ananda", color:"#ffe3a8",
    hours:["7am to 4pm", "7am to 4pm", "7am to 4pm", "7am to 4pm", "7am to 4pm", "7am to 4pm", "7am to 4pm"],
    what:"Hot, unsliced bagels that you rip apart and dip in schmear.", tip:"Bagels",
    note:"PopUp Bagels started in NYC and has a few locations in LA. They are rip & dip bagels and have ruined all other bagels for me. You have to get the salt bagel (even if that's not your go to, it's the way to do it here!). Also, they've got multiple locations so check which one is closest to you!!" },
  // any:true is for a gift that isn't at one specific place. The pin and the directions go to the address in the sheet.
  { id:"broadway", any:true, peek:[0.27,0.22], name:"A Broadway Show", kind:"Theater", lat:40.76150, lng:-73.98392, address:"1634 Broadway", far:true, amount:250, from:"parents", color:"#ffc0cf",
    usually:"Every show is different, so check your tickets.",
    what:"Pick any show you want! The pin is in the middle of the Theater District.", tip:"A Broadway show of your choosing",
    note:"there once was a girl named Willa Rae, Who wanted to move to NYC, some day. she came to life amongst its bright lights, dreams of dancing on broadway, while sporting her tights." },
  { id:"panna", peek:[0.3,-0.26], name:"Caffè Panna", kind:"Ice cream", lat:40.73694, lng:-73.98683, address:"77 Irving Pl", amount:15, from:"cloe", color:"#ffd0d6",
    hours:["Closed", "1:30pm to 9:30pm", "1:30pm to 9:30pm", "1:30pm to 9:30pm", "1:30pm to 9:30pm", "1:30pm to 9:30pm", "1:30pm to 9:30pm"],
    what:"An Italian-style ice cream shop with new flavors every day. The one in Brooklyn, at 16 Norman Ave, usually has no line.", tip:"Ice Cream :)",
    note:"Willa bean!!! I am super excited that you are moving to NYC and we are going to be neighbors (woohoo!!). This ice cream place is AMAZING and super close to us. I love getting a pint of their GF caffe panna & cream OR getting a scoop topped with their famous whipped cream and topping (i get hot fudge). They will def have a long line at the manhattan one but you should be fine with no line in Brooklyn or life hack to order the pint ahead of time!" },
  { id:"cellos", peek:[0.33,0.17], name:"Cello's Pizzeria", kind:"Pizza", lat:40.72857, lng:-73.98778, address:"36 St. Marks Pl", amount:25, from:"conrad", color:"#ffcdbb",
    usually:"They change, so call 917-475-1637 before you go.",
    what:"A classic New York slice shop on St. Marks Place.", tip:"All the pizza is insane!!!",
    note:"This is my favorite place for Pizza in NYC! Hope you like it as much as me <3" },
  { id:"bagels", peek:[-0.427,0.156], short:"Tompkins Bagels", name:"Tompkins Square Bagels", kind:"Bagels", lat:40.72792, lng:-73.98226, address:"165 Avenue A", amount:25, from:"conrad", color:"#bfe5ff",
    hours:["7am to 5pm", "7am to 5pm", "7am to 5pm", "7am to 5pm", "7am to 5pm", "7am to 5pm", "7am to 5pm"],
    what:"A neighborhood favorite for big bagels and lots of cream cheese flavors.", tip:"Bagels, obviously",
    note:"Ask for a hashbrown with your bacon egg and cheese. Takes it to a whole new level." },
  { id:"mcsorleys", peek:[-0.325,-0.325], short:"McSorley’s", name:"McSorley's Old Ale House", kind:"Ale house", lat:40.72877, lng:-73.98983, address:"15 E 7th St", amount:50, cash:true, from:"conrad", color:"#ffe0a3",
    hours:["11am to 1am", "11am to 1am", "11am to 1am", "11am to 1am", "11am to 1am", "11am to 1am", "Noon to 1am"],
    what:"The oldest bar in New York, with sawdust on the floor and history all over the walls.", tip:"CASH ONLY!",
    note:"CASH ONLY. This place is so cool. The oldest bar in NY. Get a burger and beer on me!" },
  { id:"laut", peek:[0.400,-0.280], name:"Laut", kind:"Malaysian", lat:40.73757, lng:-73.99124, address:"15 E 17th St", amount:100, from:"dad", color:"#d6f0a2",
    hours:["11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 10pm", "1pm to 10pm", "1pm to 10pm"],
    what:"Malaysian, Singaporean and Thai food just off Union Square.", tip:"Get the Hainanese Roast Chicken!! Also the Roti!!!",
    note:"Willa, you're gonna love Laut, Conrad says great things about it.\n\n\"Idk anything about Laut, but if you (Conrad) like it, that's good enough.\" - Dad" },
  { id:"lapp", peek:[0.256,0.148], name:"L'Appartement 4F", kind:"French bakery", lat:40.69508, lng:-73.99485, address:"115 Montague St", city:"Brooklyn, NY", far:true, amount:20, from:"conrad", color:"#cbd8ff",
    hours:["8am to 6pm", "8am to 6pm", "8am to 5pm", "8am to 5pm", "8am to 5pm", "8am to 4pm", "8am to 4pm"],
    what:"The original Brooklyn Heights bakery, famous for its tiny croissant cereal.", tip:"Croissants! Everything's amazing",
    note:"Maybe the best croissant in NYC??" },
  { id:"buba", peek:[0.547,-0.178], name:"Buba Bureka", kind:"Burekas", lat:40.72926, lng:-74.00125, address:"193 Bleecker St", amount:30, from:"conrad", color:"#fff0a0",
    hours:["Closed", "8am to 3pm", "8am to 3pm", "8am to 3pm", "8am to 3pm", "9am to 4pm", "9am to 4pm"],
    what:"My friend Ben's Bureka shop! These are flaky savory pastries. Ben's Israeli and one of the first creators I became friends with. He came on the first CR trip!", tip:"Breakfast/lunch",
    note:"I haven't been here yet. It's @bengingi's, who's one of the first creators we worked with. He's a total character so ask if chef Ben is there and if he is, say hi!" },
  { id:"uncommons", peek:[0.45,-0.42], short:"Uncommons", name:"The Uncommons", kind:"Board game cafe", lat:40.72942, lng:-73.99871, address:"230 Thompson St", amount:30, from:"mom", color:"#ddd0ff",
    hours:["10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to midnight", "10am to midnight"],
    what:"A cozy cafe with a whole wall of board games, more than 1,000 of them. It's $15 a person to sit down and play, with coffee, beer and wine.", tip:"A Catan game! Win win win!",
    note:"Given your upset loss last night, forgetting that last road—oopsie! I think more Catan practice at this specialized cafe will get you a long way 😎" }
];

window.DEMO=true;
