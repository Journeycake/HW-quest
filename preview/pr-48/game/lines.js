// What each bird says on screen.
// Every list is dealt like cards: a line doesn't come back until the bird has said all the others.
// Keep lines short (36 characters at most), kind to the player, and never about being hurt.
//   wait: nobody has touched anything for a while. bump, cans, portal, loop: in the air.
//   hook: Noodle's neck has caught the edge of a nest.
//   still: landed, near: landed close to the nest, gone: fell off the roof, time: took too long.
//   cuckoo: in a hidden cuckoo nest. win: in the nest, first: in on the first try, empty: no birds left.
(function(root){
const LINES={
 scrap:{ // disgruntled: everything was on purpose and somebody else's fault
  wait:['Any day now.','I had plans today, you know.','This spoon is not a chair.','Take your time. I am.','I can feel the wind judging me.','Is this thing even safe?','My lunch is getting cold.','I have seen faster statues.','Pull it back. Let it go. Easy.','I was told there would be bread.'],
  bump:['Rude.','Who put a wall there?','I meant to do that.','Oof. Politely, oof.','That wall started it.','Excuse me!','I am filing a complaint.','Bouncy. I hate bouncy.','Watch the feathers!','Again with the walls.'],
  cans:['Litter! Everywhere!','Not my cans.','I am not cleaning that up.','Strike.','Who drinks this much soup?'],
  portal:['I do not trust this.','That tickled. Stop it.','Doors. Use doors.','Where was I? Where am I?','My tail is still back there.','I left my dignity in there.','Nobody warned me it was cold.'],
  loop:['I have seen this floor before.','Is this my life now?','Hello again, ceiling.','Round and round. Wonderful.','I would like to get off.'],
  still:['Meant to do that.','The roof was in my way.','Again. But with more style.','Ten out of ten landing.','Who put that there?','I was just looking around.','This is my nest now.','I live here. Go away.','The floor and I are friends.','I call this one modern art.','Do not write that down.','Gravity cheated.','I was resting my wings.','Nobody saw that. Good.'],
  near:['I can smell it from here.','So close I am annoyed.','The nest moved. I saw it.','Somebody measured wrong.','One more hop. Not today.','I was being modest.'],
  gone:['See you downstairs!','I took the scenic route.','That is one way to leave.','I needed some air anyway.','Tell the roof I said bye.','The street has better snacks.','I can fly. I chose not to.'],
  time:['I live here now.','Wake me up when it is over.','Still going. Still grumpy.'],
  cuckoo:['This one is taken.','Whose eggs are these?','I am not babysitting.','Wrong nest. Better nest.','Nobody mention this to my nest.'],
  win:['Nailed it.','Finally. A decent chair.','I did all the work.','Do not make it weird.','Fine. That was good.','Home, lumpy home.','I am not smiling. You are.','Took you long enough.','Tell everyone. Quietly.','My nest. No visitors.'],
  first:['First try. Obviously.','I planned every bit of it.','You may applaud. Briefly.','That was mostly me.'],
  empty:['I need a snack and a new plan.','We do not speak of this round.','That was the practice one.','Again. I have nowhere to be.','I blame the spoon.']},
 noodle:{ // clueless: always surprised, always happy to be wherever he is
  wait:['Is it my turn? What is a turn?','I like this big spoon.','Are we there yet?','I forgot what we are doing.','Hello, cloud.','What does this lever do?','My neck is over here. Hi, neck!','I am ready! For what?'],
  bump:['Oh! A wall!','Hi, wall!','Was that the sky?','I found something hard!','Boing? Boing!','Which way is up?','I think I turned left.','Was that me?'],
  cans:['New friends!','They fell over. Me too!','Is it music time?','Hello, tiny barrels.'],
  portal:['I was there. Now I am here!','Which one am I?','Is it tomorrow?','The wall ate me! Nice wall.','My neck went first!','Do that again! What was that?'],
  hook:['My neck found something!','Wait. I am stuck. Yay!','Who is holding my neck?','I got here first! Partly.'],
  loop:['There is that floor again!','Am I winning?','I keep meeting myself.','So many ceilings today.'],
  still:['Is this the nest?','I made it! Where am I?','This nest is very flat.','I landed on my idea.','Did I do the thing?','The ground came to see me!','I will just live here, then.','What nest?','Wow. Floor.','I think I am upside up.'],
  near:['Is that a nest? Oh well!','What is that twiggy thing?','I waved at it!','Ooh, someone lives there.'],
  gone:['Wheee! Where are you going?','The roof ran out!','Bye, roof! Hi, street!','Down is a fun one.','I found the outside!'],
  time:['Are we still playing?','I forgot to stop.'],
  cuckoo:['These eggs are looking at me!','Is this nest a different nest?','Hello! Are you my cousin?','I found a clock bird!','Ooh, tiny blue rocks.'],
  win:['Whose nest is this?','Sticks! My favourite!','Did we win? What did we win?','It is so round in here.','I was looking for this! I think.','Oh, THIS is the nest.','Can I keep it?'],
  first:['Was that hard? I missed it.','I did it with my eyes open!','Is it always this easy?'],
  empty:['Where did all of me go?','I counted to five. Then what?','Let us do the first one again!','Was I supposed to aim?']},
 mop:{ // silly: a red fluff ball with his tongue out, thrilled by everything
  wait:['Launch me launch me launch me!','I licked the spoon.','Fluff is ready!','Bleh! That is my hello.','I am 90 percent fluff.','Do I look fast? I feel fast.','Tongue out. Wings out. Go!','I washed for this! No I did not.'],
  bump:['Floof!','I licked that wall!','Again! Again!','Tastes like brick!','Boingy boing!','Fluff power!','Blehhh!','Bonk is my middle name!'],
  cans:['Clang clang! I am a band!','I licked all three!','Crash! Best part!','Dibs on the soup!'],
  portal:['Tastes like Tuesday!','Whoosh goes the fluff!','My tongue got there first!','Zoop!','I came out fluffier!','Spit me out again!'],
  loop:['Fluff cycle!','Spin me dry!','Weeeee! Weeeee! Weeeee!','I am a laundry!'],
  still:['Ta-da! Splat!','I swept the roof for you!','Tongue landed first!','I am a rug now.','Did you see my fluff?','That was a floor hug!','Bleh! Dusty. Delicious.','I meant to mop that.','Fluff down! Fluff down!','Can I do it backwards next?'],
  near:['I can almost lick it!','So close my fluff is in!','The nest wants me. I can tell.','One more floof!'],
  gone:['Fluff overboard!','I am a fluffy comet!','Wheeeee-bleh!','Save me a snack!','Look how small you got!'],
  time:['I could do this all day!','Is it bath time?'],
  cuckoo:['EGGS! HELLO, EGGS!','Surprise nest! Best nest!','I sat on something. Sorry!','Cuckoo! No, you are cuckoo!','Can we keep it?'],
  win:['Fluff has landed!','I licked the nest. It is mine.','Snuggle time!','Best sticks ever!','Bleh! That means yay!','It fits my whole fluff!','Party in the nest!'],
  first:['One lick, one landing!','Fluff knows the way!','First try! Tongue high five!'],
  empty:['More more more!','My fluff needs a reboot.','I dropped my tongue somewhere.','Again! I was just warming up!']}};
if(typeof module!=='undefined')module.exports=LINES;else root.LINES=LINES;
})(this);
