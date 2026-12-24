// Conrad's Google Sheet of recommendations is the source of truth. A place that is not in the sheet does not belong here.
// "tip" is the sheet's "What to get there" and "note" is the note to Willa. cash:true means the gift is handed over in cash, with no Venmo request.
window.GIFT = {
  atOnce: 3,                   // how many opened gifts can wait before she has to claim one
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
  mom:     { name:"Mom", venmo:true, photo:"from-parents.jpg", face:"from-mom-face.jpg" },
  emma:    { name:"Emma", venmo:true, photo:"from-emma.jpg", face:"from-emma-face.jpg" },
  laurel:  { name:"Laurel", venmo:true, photo:"from-laurel.jpg", face:"from-laurel-face.jpg" }
};
// far:true is for places away from downtown. When they are off screen, they wait at the edge of the map with an arrow.
window.PLACES = [
  { id:"chaotic", peek:[-0.36,-0.32], short:"Chaotic Good", name:"Chaotic Good Cafe", kind:"Board game cafe", lat:40.78640, lng:-73.97635, address:"200 W 84th St", far:true, amount:10, from:"emma", color:"#ffe08a",
    hours:["8am to 10pm", "8am to 10pm", "8am to 10pm", "8am to 10pm", "8am to 11pm", "9am to 11pm", "9am to 10pm"],
    what:"A cozy Upper West Side coffee shop with shelves and shelves of board games.", tip:"Coffee!",
    note:"This is such a cozy cafe where you can also pay to use their extensive collection of board games! It's super close to my apartment so we could definitely spend a winter afternoon here :)" },
  { id:"serendipity", peek:[-0.38,-0.2], short:"Serendipity 3", name:"Serendipity 3", kind:"Dessert spot", lat:40.76186, lng:-73.96490, address:"225 E 60th St", far:true, amount:15, from:"laurel", color:"#ffc4d6",
    hours:["10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to 11pm", "10am to midnight", "10am to midnight", "10am to midnight"],
    what:"A New York dessert legend since 1954, and the cafe from the movie Serendipity.", tip:"Frozen hot chocolate",
    note:"You have to be a true NY tourist and watch the iconic 2000s romcom! Bring someone special to share with!" },
  { id:"cellos", peek:[0.116,-0.318], name:"Cello's Pizzeria", kind:"Pizza", lat:40.72857, lng:-73.98778, address:"36 St. Marks Pl", amount:25, from:"conrad", color:"#ffcdbb",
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
  { id:"laut", peek:[0.400,-0.280], name:"Laut", kind:"Malaysian", lat:40.73757, lng:-73.99124, address:"15 E 17th St", amount:100, from:"parents", color:"#d6f0a2",
    hours:["11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 9:45pm", "11:30am to 3:15pm, 5pm to 10pm", "1pm to 10pm", "1pm to 10pm"],
    what:"Malaysian, Singaporean and Thai food just off Union Square.", tip:"Get the Hainanese Roast Chicken!! Also the Roti!!!",
    note:"" },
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
    what:"A cozy cafe with a whole wall of board games, more than 1,000 of them. It's $15 a person to sit down and play, with coffee, beer and wine.", tip:"",
    note:"" }
];

window.DEMO=true;
