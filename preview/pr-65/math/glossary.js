/* HW-quest math glossary: tappable math words with age-level explanations.
   Each word has up to four levels: 0 = grades K–2, 1 = grades 3–5, 2 = grades 6–8, 3 = high school and up.
   Each level is [what it means, picture it like this, where you'll use it]. A simpler level never says
   anything that is false at a higher level; it only leaves detail out.
   ev = what the word means in everyday talk, for words that mean something else in math.
   g = the guide that teaches it. only = strands where the word is highlighted (for words like "mean"
   that are also ordinary English). Runs on the device; loaded after the libraries. */
(function(root){
'use strict';
const M=root.HWQMath;if(!M)return;
const W=[];
function T(f,g,L,x){W.push({id:f[0].replace(/[^a-z0-9]+/gi,'-').toLowerCase(),n:f[0],f,g,L,...(x||{})})}

/* ---------- counting, adding, subtracting ---------- */
T(['addend','addends'],'add-three',{
 0:['A number you are adding. In 3 + 4, both 3 and 4 are addends.','Two piles of blocks you push together. Each pile is an addend.','Adding up stickers from two packs.'],
 1:['Any of the numbers being added together. Addends can go in any order and the sum stays the same.','Ingredients going into one bowl: the order you pour them in does not change the total.','Adding up points from each level of a game.']});
T(['sum','sums'],'add-sub-meaning',{
 0:['The answer when you add. 2 + 3 = 5, so 5 is the sum.','All your toys put together in one box.','Counting how many snacks you have in all.'],
 1:['The total you get when you add numbers.','Your total score after every round of a game.','Adding up prices to see if you have enough money.'],
 3:['The result of adding terms. In algebra a sum can hold letters too, like (x + 2) + 3x.','A total bill made of different items.','Adding up costs in a budget spreadsheet.']},{ev:'In everyday talk, "do your sums" can mean any arithmetic. In math, a sum is only the answer to adding.'});
T(['difference','differences'],'sub-count-up',{
 0:['The answer when you subtract. 8 − 3 = 5, so 5 is the difference.','How many more blocks one tower has than the other.','Finding how many more points your friend scored.'],
 1:['How far apart two numbers are. You find it by subtracting the smaller number from the bigger one.','The gap between two kids\' heights.','How much change you get back at a store.'],
 2:['The result of subtracting. With negative numbers, order matters: 3 − 8 = −5, but 8 − 3 = 5.','A temperature drop from 3 °C to −5 °C is a difference of 8 degrees.','Comparing game stats or temperatures.']},{ev:'In everyday talk, a difference is any way two things are unlike. In math, it is the answer to a subtraction.'});
T(['digit','digits'],'place-value',{
 0:['One of the ten number symbols: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. The number 52 has two digits.','Like letters make words, digits make numbers.','Reading jersey numbers, phone numbers and page numbers.'],
 1:['A single symbol from 0 to 9. Where a digit sits in a number tells you what it is worth.','In 333, every digit is a 3, but each one is worth a different amount.','Reading prices and scores with lots of digits.']});
T(['place value'],'place-value',{
 0:['What a digit is worth because of where it sits. In 34, the 3 means 3 tens and the 4 means 4 ones.','Bundles of 10 sticks and loose sticks.','Counting money with dimes and pennies.'],
 1:['Each place is worth 10 times the place to its right: ones, tens, hundreds, thousands, and so on.','Moving one place left is like trading 10 small coins for one bigger coin.','Reading big numbers like a game\'s high score or a city\'s population.'],
 2:['Each place is worth 10 times the place to its right, and that keeps going right of the decimal point: tenths, hundredths, thousandths.','A car\'s odometer rolling over from 0.9 to 1.0.','Reading money, sports times and measurements with decimals.']});
T(['regroup','regrouping','regrouped'],'add-regroup',{
 0:['Trading 10 ones for 1 ten, or 1 ten for 10 ones, so you can add or subtract.','Swapping 10 pennies for a dime.','Making change when you buy something.'],
 1:['Trading between places: 10 in one place becomes 1 in the next place to the left, and the other way round. Carrying and borrowing are both regrouping.','Breaking a $10 bill into ten $1 bills so you can pay $3.','Adding and subtracting big numbers on paper.']});
T(['even'],'even-odd',{
 0:['A number you can split into two equal groups with nothing left over. 2, 4, 6, 8 and 10 are even.','Kids lining up in pairs with nobody left without a buddy.','Sharing snacks fairly between two people.'],
 1:['A whole number that can be divided by 2 with no remainder. Even numbers end in 0, 2, 4, 6 or 8.','House numbers on one side of a street are usually even.','Splitting things in half, and finding which side of the street a house is on.'],
 2:['An integer that is a multiple of 2, so it can be written as 2n. Zero and negative numbers like −4 are even too.','Every second step on a number line, in both directions.','Programming: checking if a number is even is a common coding trick.']},{ev:'In everyday talk, "even" can mean flat or fair, or "even so". In math, an even number splits into two equal groups.',only:['A']});
T(['odd'],'even-odd',{
 0:['A number that has one left over when you make pairs. 1, 3, 5, 7 and 9 are odd.','Kids lining up in pairs, with one kid left without a buddy.','Taking turns: with an odd number of cookies, someone gets one more.'],
 1:['A whole number that leaves a remainder of 1 when you divide it by 2. Odd numbers end in 1, 3, 5, 7 or 9.','The other side of the street from the even house numbers.','Finding house numbers and splitting things into teams.']},{ev:'In everyday talk, odd means strange. In math, an odd number has one left over when you make pairs.',only:['A']});

/* ---------- multiplying and dividing ---------- */
T(['array','arrays'],'mult-meaning',{
 1:['Objects set out in equal rows and columns. An array with 3 rows of 4 shows 3 × 4 = 12.','An egg carton, or rows of seats in a movie theater.','Counting seats, tiles, or squares on a game board without counting one by one.'],
 2:['A rectangle of rows and columns. In math it shows multiplication; in coding, an array is a list of values.','A spreadsheet grid.','Area models, and lists of data in computer programs.']});
T(['product','products'],'mult-meaning',{
 1:['The answer when you multiply. 4 × 5 = 20, so 20 is the product.','4 bags with 5 marbles each: the product is all the marbles.','Working out the cost of several of the same item.'],
 2:['The result of multiplying numbers or expressions. 3x times 2 has the product 6x.','The total area of a rectangle: length times width.','Working out totals, areas and prices.']},{ev:'In everyday talk, a product is something made or sold. In math, it is the answer to a multiplication.'});
T(['factor','factors'],'factors-multiples',{
 1:['A number you multiply. In 3 × 4 = 12, 3 and 4 are factors of 12.','Ways to arrange 12 chairs in equal rows: 1 row of 12, 2 of 6, 3 of 4.','Splitting a group into equal teams.'],
 2:['A whole number that divides another with no remainder. 1, 2, 3, 4, 6 and 12 are the factors of 12.','The sizes of equal groups you can make with no one left over.','Simplifying fractions and planning equal groups.'],
 3:['Anything multiplied to make a product. In (x + 2)(x − 3), each bracket is a factor. Factoring means splitting into factors.','Taking apart a finished LEGO model back into its pieces.','Solving equations, and in code that breaks big problems into smaller ones.']},{ev:'In everyday talk, a factor is any reason something happens. In math, a factor is something you multiply.'});
T(['multiple','multiples'],'factors-multiples',{
 1:['What you get when you multiply a number by 1, 2, 3, and so on. Multiples of 5: 5, 10, 15, 20…','Skip counting: the numbers you land on.','Counting by 5s with nickels, or cars with 4 wheels each.'],
 2:['A number times any whole number. 24 is a multiple of 6 and of 8, so it is a common multiple.','Two buses on different schedules: common multiples show when they arrive together.','Common denominators, and timing things that repeat.']});
T(['quotient','quotients'],'div-meaning',{
 1:['The answer when you divide. 12 ÷ 3 = 4, so 4 is the quotient.','12 cookies shared by 3 friends: each friend\'s share is the quotient.','Splitting a pizza, a bill or a bag of candy evenly.'],
 2:['The result of dividing. It can be a whole number, a fraction or a decimal: 7 ÷ 2 = 3.5.','Miles per gallon is a quotient: miles divided by gallons.','Rates, averages and unit prices are all quotients.']});
T(['dividend','dividends'],'long-div',{
 1:['The number being divided up. In 20 ÷ 4, 20 is the dividend.','The whole bag of candy before you share it out.','Sharing something out evenly.'],
 2:['The amount being divided. In a fraction, the numerator plays the same part.','The total cost of a pizza before you split the bill.','Splitting costs, and dividing in long division.']},{ev:'In money talk, a dividend is a payment a company makes to people who own its shares. In math, it is the number being divided.'});
T(['divisor','divisors'],'long-div',{
 1:['The number you divide by. In 20 ÷ 4, 4 is the divisor.','How many friends are sharing the candy.','Sharing, and making equal teams.'],
 2:['The number you divide by. It can never be 0. A divisor of a number is also another name for a factor.','The number of people splitting a restaurant bill.','Splitting costs and working out unit prices.']});
T(['remainder','remainders'],'long-div',{
 1:['What is left over when a number can\'t be shared out evenly. 13 ÷ 4 = 3 R 1.','13 cards dealt to 4 players: each gets 3 and 1 is left.','Dealing cards, and fitting people into cars or teams.'],
 2:['What is left after dividing whole numbers. It is always smaller than the divisor. Remainders can also be written as a fraction or decimal.','A clock wraps around at 12: that is remainder math.','Clocks, calendars ("what day will it be in 100 days?") and computer code.']});
T(['prime','prime number','prime numbers','primes'],'factors-multiples',{
 1:['A whole number bigger than 1 that has exactly two factors: 1 and itself. 2, 3, 5, 7 and 11 are prime.','A number of chairs you can only line up as one straight row.','Number puzzles and games.'],
 2:['A whole number above 1 whose only factors are 1 and itself. 1 is not prime. Every whole number above 1 is a product of primes.','Primes are the building blocks every number is made from.','Online security: encryption that keeps passwords and messages private is built on huge prime numbers.']},{ev:'In everyday talk, prime means top quality or main. In math, a prime number has exactly two factors.'});
T(['composite'],'factors-multiples',{
 1:['A whole number with more than two factors. 6 is composite: 1, 2, 3 and 6.','A number of chairs you can arrange in more than one rectangle.','Planning equal teams or rows.'],
 2:['A whole number above 1 that is not prime, so it can be written as a product of smaller whole numbers.','A LEGO model built from smaller bricks.','Factoring and simplifying fractions.']});
T(['order of operations'],'order-ops',{
 1:['The agreed order to do math steps: brackets first, then multiply and divide, then add and subtract.','A recipe: you have to do steps in the right order or it turns out wrong.','Calculators and spreadsheets follow it.'],
 2:['The rule everyone uses so an expression has one answer: Parentheses, Exponents, then Multiplication and Division left to right, then Addition and Subtraction left to right.','Traffic rules: everyone follows the same order so there are no crashes.','Spreadsheets, coding and calculators all follow it.']});
T(['estimate','estimating','estimation'],'rounding',{
 1:['A close guess you make with easy numbers. 49 + 21 is about 50 + 20 = 70.','Guessing how many jelly beans are in a jar.','Checking if you have enough money before you get to the register.'],
 2:['A quick approximate answer, usually from rounding, used to check if an exact answer is sensible.','Glancing at the clock and saying "about 20 minutes left".','Checking calculator answers, planning time and budgets.']});

/* ---------- fractions and decimals ---------- */
T(['numerator','numerators'],'fraction-meaning',{
 1:['The top number of a fraction. It tells how many parts you have. In 3/4, it is 3.','You ate 3 of the 4 slices of pizza: 3 is the numerator.','Recipes like 3/4 cup.'],
 2:['The top of a fraction: the number being divided. In a/b, a is the numerator.','The part of a group that matches, like 3 of 4 free throws made.','Rates, percents and probabilities.']});
T(['denominator','denominators'],'fraction-meaning',{
 1:['The bottom number of a fraction. It tells how many equal parts the whole is cut into. In 3/4, it is 4.','A pizza cut into 4 equal slices: 4 is the denominator.','Recipes, rulers and sharing.'],
 2:['The bottom of a fraction: the number you divide by. It can never be 0. Fractions need a common denominator to be added.','Slices must be the same size before you can count them together.','Adding fractions, rates and probabilities.']});
T(['equivalent'],'equivalent-fractions',{
 1:['Equal in value, even though it looks different. 1/2 and 2/4 are equivalent.','Half a pizza is the same amount whether it is cut into 2 big slices or 4 small ones.','Measuring with different cups when cooking.'],
 2:['Having the same value. Equivalent fractions, ratios and expressions are just different ways to write the same amount.','A quarter and 25 pennies: different looks, same value.','Simplifying, comparing prices, and checking answers.'],
 3:['Always equal, for every allowed value. 2(x + 3) and 2x + 6 are equivalent expressions; equivalent equations have the same solutions.','Two routes on a map that always end at the same place.','Rewriting formulas in a form that is easier to use.']});
T(['simplest form','lowest terms'],'simplify-fractions',{
 1:['A fraction written with the smallest numbers possible. 4/8 in simplest form is 1/2.','Calling it "half a pizza" instead of "4 eighths of a pizza".','Giving answers the way teachers and recipes expect.'],
 2:['A fraction whose numerator and denominator have no common factor except 1.','Saying the same thing in fewer words.','Clean answers in fractions, ratios and probabilities.']});
T(['improper fraction','improper fractions'],'mixed-numbers',{
 1:['A fraction where the top is bigger than or equal to the bottom, like 7/4. It is worth 1 or more.','7 quarter-slices of pizza: more than one whole pizza.','Measuring when a recipe is doubled.'],
 2:['A fraction with numerator ≥ denominator. It is not wrong; algebra usually prefers it to a mixed number.','7/4 and 1 3/4 are the same amount, written two ways.','Algebra and multiplying fractions are easier with improper fractions.']});
T(['mixed number','mixed numbers'],'mixed-numbers',{
 1:['A whole number and a fraction together, like 2 1/2.','Two whole sandwiches and half of another.','Recipes, measuring wood or fabric, and race distances.'],
 2:['A whole number plus a proper fraction. 2 1/2 means 2 + 1/2, not 2 × 1/2.','Reading a tape measure: 5 3/8 inches.','Building and craft projects, recipes and sports stats.']});
T(['reciprocal','reciprocals'],'div-fractions',{
 2:['A number flipped upside down: the reciprocal of 2/3 is 3/2. A number times its reciprocal is 1.','Flipping a fraction like flipping a pancake.','Dividing fractions: multiply by the reciprocal.'],
 3:['The multiplicative inverse, 1/x. Every number except 0 has one. Perpendicular slopes are negative reciprocals.','Speed in minutes per mile is the reciprocal of miles per minute.','Rates, slopes and solving equations.']});
T(['decimal','decimals'],'decimals-place',{
 1:['A number with a dot, the decimal point, that shows parts smaller than one. 0.5 means 5 tenths, or one half.','Money: $2.75 is 2 dollars and 75 hundredths of a dollar.','Prices, race times, and measurements.'],
 2:['A way to write numbers using place value to the right of the decimal point: tenths, hundredths, thousandths.','A stopwatch showing 9.58 seconds.','Money, sports stats, and anything you measure.']},{ev:'People often say "decimal" to mean the dot. In math, a decimal is the whole number written with place values past that dot.'});

/* ---------- ratios, rates, percents ---------- */
T(['ratio','ratios'],'ratio-meaning',{
 2:['A comparison of two amounts, like 2 cups of flour to 1 cup of sugar, written 2:1 or 2 to 1.','A recipe: double everything and it still tastes the same, because the ratio stays the same.','Recipes, mixing paint or drinks, game win–loss records.'],
 3:['A comparison a : b of two quantities. It keeps its value when both parts are multiplied by the same number.','The screen shape 16:9 stays the same on a phone or a cinema screen.','Screen sizes, maps, mixtures, and odds.']});
T(['rate','rates'],'unit-rate',{
 2:['A ratio that compares two different kinds of things, like miles per hour or dollars per pound.','Your typing speed in words per minute.','Speed, prices per ounce, pay per hour, data per month.'],
 3:['A ratio of two quantities with different units. On a graph, a rate is a slope.','How fast a phone battery drains: percent per hour.','Speed, wages, interest rates, and slopes.']});
T(['unit rate','unit rates'],'unit-rate',{
 2:['A rate for one unit of something: how much for 1, like $3 per pound or 60 miles per hour.','The price sticker that says "per ounce" at the store.','Finding the better buy, and comparing speeds or pay.']});
T(['proportion','proportions','proportional'],'proportion-missing',{
 2:['A statement that two ratios are equal, like 2/3 = 4/6. Two amounts are proportional if one is always the same number times the other.','A recipe for 4 people scaled up to 8: everything doubles together.','Scaling recipes, reading maps, and resizing pictures.'],
 3:['Proportional quantities have y = kx for a constant k. Their graph is a straight line through the origin.','Pay that is the same amount for every hour you work.','Unit conversions, maps, and similar shapes.']},{ev:'In everyday talk, proportion can mean size ("of huge proportions"). In math, it means two ratios are equal.'});
T(['constant of proportionality'],'proportional-check',{
 2:['The fixed number k in y = kx. It tells how much y you get for each 1 of x.','The price per song when every song costs the same.','Hourly pay, unit price, and speed.']});
T(['scale factor','scale factors'],'scale-drawings',{
 2:['The number you multiply every length by to enlarge or shrink a shape.','Zooming in on a photo by 2: everything gets twice as long.','Maps, models, blueprints and resizing pictures.'],
 3:['The multiplier k in a dilation or similarity. Areas scale by k² and volumes by k³.','A model car built at 1:24.','Models, 3D printing, and scaling recipes or images.']});
T(['percent','percents','percentage'],'frac-dec-pct',{
 1:['A part out of 100. 50% means 50 out of 100, which is one half.','A phone battery at 100% is full and at 50% is half full.','Battery levels, test scores, and sales.'],
 2:['A ratio per 100. 35% = 35/100 = 0.35.','A loading bar filling up to 100%.','Sales, tips, taxes, grades and sports stats.']},{ev:'People use "percentage" loosely to mean a share. In math, a percent is exactly a number out of 100.'});
T(['discount','discounts'],'discount-tax',{
 2:['The amount taken off a price. A 20% discount on $50 is $10 off.','"20% off" on a game in a sale.','Shopping, especially in sales.']});
T(['interest'],'simple-interest',{
 2:['Money paid for using money. Banks pay you interest on savings; you pay interest when you borrow.','Renting money: the interest is the rent.','Savings accounts, loans and credit cards.'],
 3:['A percent of the principal paid per time period. Simple interest is I = Prt; compound interest grows on itself.','A snowball growing as it rolls: compound interest.','Car loans, student loans, credit cards and savings.']},{ev:'In everyday talk, interest means wanting to know about something. In money math, it is the cost of borrowing or the reward for saving.',only:['F','G']});
T(['principal'],'simple-interest',{
 2:['The starting amount of money you save or borrow, before any interest.','The money you first put in a savings account.','Savings accounts and loans.']},{ev:'At school, the principal is the head teacher. In money math, it is the starting amount.'});

/* ---------- integers and powers ---------- */
T(['integer','integers'],'integers-add',{
 2:['A whole number or its negative: …, −2, −1, 0, 1, 2, … No fractions or decimals.','Floors in a building with basements: 3, 2, 1, 0, −1, −2.','Temperatures below zero, elevation, and money owed.'],
 3:['A member of the set ℤ = {…, −2, −1, 0, 1, 2, …}.','Steps on a staircase, never the space between steps.','Coding, where integers and decimals are stored differently.']});
T(['absolute value'],'absolute-value',{
 2:['How far a number is from 0, ignoring the sign. |−5| = 5 and |5| = 5.','Walking 5 blocks east or 5 blocks west: either way you walked 5 blocks.','Distances, temperature changes, and error sizes.'],
 3:['|x| = x if x ≥ 0 and −x if x < 0. |a − b| is the distance between a and b.','A V-shaped graph: distance from a point.','Tolerances in engineering, like "within 0.1 mm".']});
T(['exponent','exponents'],'exponents',{
 2:['The small raised number that says how many times to multiply the base by itself. In 2³, the exponent is 3: 2 × 2 × 2 = 8.','A chain message where each person sends it to 2 more people.','Area (cm²), volume (cm³), and computer memory sizes.'],
 3:['The power in bⁿ. Exponents can be zero, negative or fractions: b⁰ = 1, b⁻ⁿ = 1/bⁿ, b^(1/2) = √b.','Videos going viral: views multiply each day.','Population growth, compound interest and science.']});
T(['base'],'exponents',{
 1:['The bottom side of a shape, or the face a solid sits on.','The floor of a box.','Finding area of triangles and volume of boxes.'],
 2:['In 5³, the base is 5: the number being multiplied by itself. In shapes, the base is the side or face you measure from.','The thing being copied in a chain of copies.','Exponents, area and volume formulas.'],
 3:['The number b in bⁿ or log_b. Base 10 runs our number system and base 2 runs computers.','Base 10 is counting on 10 fingers; base 2 is a light switch, on or off.','Computers, logarithms and exponential growth.']},{ev:'In everyday talk, base means the bottom or a home base. In math, it can be the bottom of a shape or the number raised to a power.'});
T(['power','powers'],'exponents',{
 2:['A number made by multiplying a number by itself. 8 is a power of 2 (2 × 2 × 2). "To the power of 3" means exponent 3.','1, 10, 100, 1,000: the powers of 10.','Computer storage sizes, and scientific notation.']},{ev:'In everyday talk, power means strength or electricity. In math, it is about repeated multiplication.',only:['A','E','G','F']});
T(['perfect square','perfect squares'],'square-roots',{
 2:['A number you get by multiplying a whole number by itself: 1, 4, 9, 16, 25…','Tiles you can arrange into a perfect square.','Square rooms and gardens, and checking square roots.']});
T(['square root','square roots'],'square-roots',{
 2:['The number that times itself gives the number you started with. √25 = 5 because 5 × 5 = 25.','A square garden has an area of 25 m²: each side is √25 = 5 m.','Finding side lengths and the Pythagorean theorem.'],
 3:['√a is the non-negative number whose square is a. x² = a has two solutions, ±√a.','Undoing a square, like unlocking a lock.','Distance, physics formulas, and statistics.']});
T(['radical','radicals'],'radicals-simplify',{
 3:['An expression with a root sign, like √12 or ∛x. The number inside is the radicand.','A box that undoes squaring.','Distance and physics formulas.']},{ev:'In everyday talk, radical means extreme or "awesome". In math, it is a root sign.'});
T(['rational number','rational numbers','rational'],'rational-irrational',{
 2:['Any number that can be written as a fraction of two integers, like 3, −1/2 or 0.75.','A number that fits exactly on a ruler marked with enough tiny divisions.','Money, measurements and almost every number on a calculator.']},{ev:'In everyday talk, rational means sensible. In math, a rational number is a ratio of two integers.',only:['A']});
T(['irrational number','irrational numbers','irrational'],'rational-irrational',{
 2:['A number that can\'t be written as a fraction. Its decimal goes on forever without repeating, like π or √2.','A number no ruler can mark exactly, however small the divisions.','Circles (π), diagonals of squares (√2), and nature\'s patterns.']},{ev:'In everyday talk, irrational means not sensible. In math, it only means the number can\'t be written as a fraction.',only:['A']});
T(['scientific notation'],'sci-notation',{
 2:['A short way to write very big or very small numbers: a number from 1 to 10 times a power of 10, like 3 × 10⁸.','A nickname for a huge number so you don\'t write all the zeros.','Space distances, bacteria sizes, and calculator displays.']});

/* ---------- algebra ---------- */
T(['variable','variables'],'evaluate-expressions',{
 2:['A letter that stands for a number you don\'t know yet or that can change, like x.','A mystery box: x is whatever number is inside.','Formulas, spreadsheets and game code (score, lives, level).'],
 3:['A symbol for a quantity that can take different values. In a function, x is the input variable and y the output.','A setting on a phone you can change.','Coding, science formulas and data analysis.']});
T(['expression','expressions'],'parts-of-expression',{
 2:['Numbers, letters and operations without an equal sign, like 3x + 5. You can simplify it, but not solve it.','A phrase, not a full sentence.','Writing formulas for costs, like 5 + 2n for $5 plus $2 a ride.'],
 3:['A combination of terms, like 2x² − 3x + 1. Equivalent expressions have the same value for every x.','A recipe written as a formula.','Spreadsheet formulas and code.']},{ev:'In everyday talk, an expression is a look on your face or a saying. In math, it is a group of numbers and letters with no equal sign.'});
T(['term','terms'],'parts-of-expression',{
 2:['A part of an expression separated by + or −. 3x + 5 has two terms: 3x and 5. In a sequence, a term is one number in the list.','Train cars joined by + signs.','Simplifying and solving equations.']},{ev:'At school, a term is part of the year, and a term can also be a word. In algebra, a term is one part of an expression.',only:['E','G']});
T(['like terms'],'combine-like-terms',{
 2:['Terms with exactly the same letters and powers, like 3x and 5x. You can add them: 8x.','Apples with apples: 3 apples + 5 apples = 8 apples, but apples + bananas don\'t combine.','Simplifying expressions before solving.']});
T(['coefficient','coefficients'],'parts-of-expression',{
 2:['The number in front of a letter. In 7x, the coefficient is 7.','The 7 in "7 boxes of x pencils".','Formulas for prices and rates.'],
 3:['The constant that multiplies a variable term. In ax² + bx + c, a and b are coefficients.','Each dial on a mixing board controls how much of each part you get.','Quadratic formula, regression lines and physics.']});
T(['constant','constants'],'parts-of-expression',{
 2:['A number on its own that does not change, like the 5 in 3x + 5.','A $5 entry fee that doesn\'t change however many rides you take.','Fixed costs, starting values.'],
 3:['A fixed value. In y = mx + b, b is a constant; in functions, constants set the shape and position.','The speed of light: it never changes.','Physics, finance and coding.']});
T(['distributive property'],'distributive',{
 2:['Multiplying a sum by a number is the same as multiplying each part and adding: 3(x + 2) = 3x + 6.','Handing a party bag to each kid in two groups: everyone in both groups gets one.','Mental math (6 × 14 = 6 × 10 + 6 × 4), and expanding brackets.']});
T(['substitute','substitution'],'evaluate-expressions',{
 2:['Put a number in place of a letter. If x = 4, then 2x + 1 becomes 2(4) + 1 = 9.','A substitute player going in for someone on the team.','Using formulas: plug in the numbers you know.'],
 3:['Replace a variable with a value or an expression. Substitution can solve a system of equations.','Swapping one LEGO piece for another the same size.','Formulas in science and spreadsheets.']},{ev:'A substitute teacher fills in for your teacher. In math, a number fills in for a letter.'});
T(['evaluate','evaluating'],'evaluate-expressions',{
 2:['Work out the value of an expression once you know the numbers.','Pressing = on a calculator.','Using a formula to get an answer, like a price or a distance.']},{ev:'In everyday talk, evaluate means judge or rate. In math, it means work out the value.'});
T(['equation','equations'],'one-step-add',{
 1:['A math sentence with an equal sign that says two things have the same value, like 3 + 4 = 7.','A balanced seesaw.','Number puzzles and checking work.'],
 2:['A statement that two expressions are equal, like 2x + 5 = 17. Solving it means finding the x that makes it true.','A balanced scale: do the same thing to both sides and it stays balanced.','Working out unknowns: how many hours to work to buy something.'],
 3:['A statement of equality that may be true for some values, all values or none. Its solutions make it true.','A lock: the solution is the key that fits.','Science, engineering, budgeting and coding.']});
T(['inequality','inequalities'],'one-step-ineq',{
 2:['A math sentence that uses <, >, ≤ or ≥ instead of =. x > 3 means x is any number bigger than 3.','"You must be at least 48 inches tall to ride": height ≥ 48.','Height limits, age ratings, speed limits and budgets.'],
 3:['A comparison whose solutions are usually a whole range of values. Multiplying or dividing by a negative flips the sign.','A speed limit zone: lots of speeds are allowed.','Budgets, limits and planning in business.']},{ev:'In everyday talk, inequality means unfairness. In math, it is a comparison using < or >.'});
T(['solution','solutions'],'one-step-add',{
 2:['A value that makes an equation or inequality true. For x + 3 = 10, the solution is 7.','The key that opens the lock.','Any problem where you work out a missing amount.'],
 3:['A value, or set of values, that makes the statement true. Some equations have no solution; some have infinitely many.','For a system, the point where two paths cross.','Engineering, economics and science.']},{ev:'In everyday talk, a solution can be a liquid mixture or a fix for a problem. In math, it is the value that makes the statement true.',only:['E','G']});
T(['inverse operation','inverse operations'],'one-step-add',{
 2:['The operation that undoes another. Adding undoes subtracting, and dividing undoes multiplying.','Zipping and unzipping a jacket.','Solving equations, and working backwards in puzzles.']});
T(['isolate'],'two-step',{
 2:['Get the letter by itself on one side of the equation.','Getting one puzzle piece alone so you can see it clearly.','Solving any equation or formula.']});
T(['simplify','simplifying','simplified'],'combine-like-terms',{
 1:['Write something in a shorter, easier way without changing its value.','Saying "half" instead of "four eighths".','Fractions and clean answers.'],
 2:['Rewrite an expression in a shorter equivalent form, for example by combining like terms.','Packing a messy bag into neat groups.','Making formulas quicker to use.']});
T(['polynomial','polynomials'],'polynomials-add',{
 3:['A sum of terms where each term is a number times a variable to a whole-number power, like 3x² − 2x + 7.','LEGO built only from standard bricks: x, x², x³ and numbers.','Modelling curves in physics, games and design software.']});
T(['binomial','binomials'],'polynomials-mult',{
 3:['A polynomial with exactly two terms, like x + 5.','A bicycle has two wheels; a binomial has two terms.','Multiplying brackets and probability.']});
T(['trinomial','trinomials'],'factor-trinomial',{
 3:['A polynomial with exactly three terms, like x² + 5x + 6.','A tricycle has three wheels.','Factoring quadratics.']});
T(['degree','degrees'],'angles-measure',{
 1:['A unit for measuring angles, written °. A full turn is 360°; a square corner is 90°.','Turning all the way around on a skateboard is a 360.','Skateboarding tricks, maps, and turning in games.'],
 2:['A unit for angles (a full turn is 360°) and for temperature (°F, °C).','A quarter turn is 90°; a half turn is 180°.','Sports, building, maps and weather.'],
 3:['For angles: 1/360 of a turn. For a polynomial: its highest power, so 4x³ + x has degree 3.','A degree-2 polynomial makes a parabola, like a ball\'s flight.','Engineering, navigation and modelling.']},{ev:'A degree is also a college qualification. In math it measures angles, temperature or the highest power in a polynomial.'});
T(['quadratic','quadratics'],'quadratic-factoring',{
 3:['An expression or equation where the highest power is 2, like x² − 5x + 6 = 0. Its graph is a parabola.','The path of a basketball shot.','Physics of throwing and jumping, area problems, and profit models.']});
T(['parabola','parabolas'],'quadratic-graphs',{
 3:['The U-shaped graph of a quadratic function.','A fountain\'s arc of water, or a ball thrown in the air.','Satellite dishes, headlights, bridges and game physics.']});
T(['vertex','vertices'],'quadratic-graphs',{
 1:['A corner where sides or edges meet. A triangle has 3 vertices.','The corners of a cube.','Building shapes and models.'],
 3:['A corner point; for a parabola, the vertex is its highest or lowest point.','The top of a ball\'s flight.','Finding the maximum height or the best price.']});
T(['axis of symmetry'],'quadratic-graphs',{
 3:['The line that cuts a parabola into two mirror-image halves. It passes through the vertex.','A fold line in a butterfly picture.','Graphing parabolas and design.']});
T(['discriminant'],'quadratic-formula',{
 3:['b² − 4ac in the quadratic formula. It tells how many real solutions there are: positive two, zero one, negative none.','A quick test before you do the whole calculation.','Checking if a thrown ball ever reaches a height.']});
T(['root','roots'],'poly-zeros',{
 3:['A value of x that makes a function equal 0. On a graph it is where the curve crosses the x-axis.','Where a ball\'s path lands back on the ground.','Finding break-even points and landing points.']},{only:['E','G']});
T(['coordinate plane'],'coordinate-plane',{
 1:['A flat grid made by a number line across (x-axis) and one up and down (y-axis).','A map grid in a board game: go across, then up.','Maps, battleship-style games, and screen pixels.'],
 2:['A grid where every point has an x and y value. The axes cross at the origin (0, 0) and split it into four quadrants.','A video game map.','Graphs, maps, design and game coding.']});
T(['ordered pair','ordered pairs'],'coordinate-plane',{
 1:['Two numbers in brackets, like (3, 5), that tell you where a point is: across first, then up.','"Along the corridor, then up the stairs."','Maps and board games.'],
 2:['A pair (x, y) that gives a point. Order matters: (2, 5) is not the same as (5, 2).','Seat numbers: row, then seat.','Graphs, maps and game coordinates.']});
T(['origin'],'coordinate-plane',{
 1:['The point (0, 0), where the two axes cross.','The starting square on a game board.','Graphs and maps.']},{ev:'In everyday talk, origin means where something came from. On a graph, it is the point (0, 0).',only:['G','M']});
T(['x-axis','y-axis','axis','axes'],'coordinate-plane',{
 1:['The number lines on a graph. The x-axis goes across and the y-axis goes up and down.','The bottom and side edges of a chart.','Reading charts and graphs.'],
 2:['The two perpendicular number lines that set up a graph. Each axis has a label and a scale.','The edges of a map with letters on one side and numbers on the other.','Reading charts in science, sports and news.']});
T(['slope','slopes'],'slope-two-points',{
 2:['How steep a line is: how much it goes up (rise) for every step across (run).','A ski hill: a bigger slope is a steeper run.','Ramps, roofs, roads, and speed on a distance-time graph.'],
 3:['m = (y₂ − y₁)/(x₂ − x₁), the rate of change of a line. Positive goes up to the right, negative goes down, zero is flat.','A wheelchair ramp must have a gentle slope by law.','Rates in science, finance and data trends.']},{ev:'In everyday talk, a slope is a hill. In math, slope is a number that measures how steep a line is.'});
T(['y-intercept','x-intercept','intercept','intercepts'],'intercepts',{
 2:['Where a line crosses an axis. The y-intercept is where it crosses the y-axis, when x = 0.','A starting point: how much you have before anything changes.','Starting fees, like a $3 base fare in a taxi.'],
 3:['The y-intercept is the point (0, b); an x-intercept is a point (a, 0), a zero of the function.','Where the path crosses the road.','Fixed costs and break-even points.']});
T(['rate of change'],'slope-rate',{
 2:['How much one quantity changes for each 1 unit of another, like dollars per hour.','How fast a plant grows each week.','Speed, growth, pay and prices.'],
 3:['Change in output over change in input. For a line it is the slope; for a curve the average rate of change depends on the interval.','A car\'s speed at different parts of a trip.','Physics, economics and data trends.']});
T(['linear'],'slope-intercept',{
 2:['Making a straight line. In a linear pattern, the amount goes up or down by the same step each time.','Saving the same $5 every week.','Steady pay, steady speed, and simple budgets.'],
 3:['Of the form y = mx + b, with a constant rate of change.','Adding the same amount each step.','Budgets, unit costs and trend lines.']});
T(['function','functions'],'functions',{
 2:['A rule that gives exactly one output for each input, like "multiply by 2".','A vending machine: press B3 and you always get the same snack.','Spreadsheets, apps and game code are full of functions.'],
 3:['A relation where each input x has exactly one output f(x). It can be shown as a rule, table, graph or words.','A machine in a factory: put something in, get one thing out.','Coding, physics, economics and data science.']},{ev:'In everyday talk, a function can be a party or what something is for. In math, it is a rule with one output for each input.',only:['G','E']});
T(['domain'],'domain-range',{
 3:['All the inputs (x-values) a function is allowed to take.','The ages a ride is open to.','Coding (what inputs are valid) and real-world limits.']},{ev:'A domain can also be a website name or an area someone controls. For a function, it is the set of allowed inputs.'});
T(['range'],'spread',{
 2:['In data, the biggest value minus the smallest. It shows how spread out the data is.','The gap between the shortest and tallest kid in class.','Sports stats, test scores and weather.'],
 3:['In statistics, max − min. For a function, the range is the set of all outputs.','The heights a ball reaches during its flight.','Data analysis and modelling.']},{ev:'In everyday talk, a range can be a stove, mountains or a choice of things. In math, it means spread of data or the outputs of a function.',only:['S','G']});
T(['system of equations','systems of equations','system'],'systems-substitution',{
 2:['Two or more equations that are true at the same time. The solution works in both.','Two clues in a mystery: the answer has to fit both.','Comparing phone plans: when do two plans cost the same?'],
 3:['A set of equations solved together. For two lines, the solution is where they cross; parallel lines mean no solution.','Two paths crossing on a map.','Business break-even, mixtures, and planning.']},{only:['E','G']});
T(['exponential'],'exponential',{
 3:['Growing or shrinking by the same multiplier each step, like y = a·bˣ.','A video going viral: views double every day.','Population growth, interest, and how medicine leaves the body.']});
T(['logarithm','logarithms','log'],'logarithms',{
 3:['The exponent you need. log₂ 8 = 3 because 2³ = 8.','Counting how many doublings it takes.','Earthquake (Richter) and sound (decibels) scales, and pH.']});
T(['inverse function','inverse'],'inverse-functions',{
 3:['A function that undoes another. If f(2) = 5, then f⁻¹(5) = 2.','Decoding a secret message that was encoded.','Converting units back and forth, and codes.']},{only:['G']});
T(['complex number','complex numbers','imaginary'],'complex-numbers',{
 3:['A number a + bi, where i = √−1. Imaginary numbers are just as useful as real ones.','A second number line at right angles to the first.','Electrical engineering, signal processing and sound.']},{ev:'Imaginary sounds made-up, and complex sounds complicated. In math, both are exact names for a kind of number.'});
T(['series'],'series',{
 3:['The sum of the terms of a sequence, like 1 + 2 + 4 + 8.','Adding up all your savings deposits.','Loan payments and savings plans.']},{ev:'A TV series is a set of episodes. In math, a series is a sum of a sequence.'});
T(['radian','radians'],'unit-circle',{
 3:['An angle unit: the angle that cuts an arc as long as the radius. 180° = π radians.','Measuring a turn by how far you walk around the circle.','Physics, animation and game code.']});

/* ---------- geometry and measurement ---------- */
T(['perimeter'],'perimeter',{
 1:['The distance all the way around the outside of a shape.','A fence around a yard.','Fencing, picture frames and running around a track.'],
 2:['The total length of a shape\'s boundary. For a circle, it is called circumference.','Edging tape around a room.','Building, gardening and sports fields.']});
T(['area'],'area-rect',{
 1:['How much flat space a shape covers, counted in squares.','How many floor tiles cover a room.','Carpets, gardens, and screen sizes.'],
 2:['The size of a surface in square units, like m² or ft².','Paint you need to cover a wall.','Painting, flooring, land and phone screens.']});
T(['square unit','square units'],'area-rect',{
 1:['A square with sides 1 unit long, used to measure area, like 1 cm² or 1 ft².','One floor tile.','Measuring rooms and gardens.']});
T(['volume'],'volume-prism',{
 1:['How much space a solid object takes up, counted in cubes.','How many sugar cubes fill a box.','Packing boxes and filling containers.'],
 2:['The amount of 3D space inside a shape, in cubic units like cm³.','Water filling a fish tank.','Shipping, cooking, fish tanks and pools.']},{ev:'In everyday talk, volume means loudness. In math, it means how much space a solid fills.',only:['M']});
T(['polygon','polygons'],'classify-shapes',{
 1:['A flat shape with straight sides that closes up, like a triangle or a hexagon.','Shapes made from straight sticks with no gaps.','Signs, tiles and drawing.'],
 2:['A closed 2D figure made of straight line segments. Regular polygons have equal sides and angles.','A stop sign is an octagon.','Design, video game graphics (3D models are made of polygons).']});
T(['quadrilateral','quadrilaterals'],'classify-shapes',{
 1:['Any flat shape with 4 straight sides: squares, rectangles, rhombuses and trapezoids.','Doors, phones, books and windows.','Building and drawing.']});
T(['parallel'],'parallel-perpendicular',{
 1:['Lines that go in the same direction and never meet, like train tracks.','Train tracks or the lines on notebook paper.','Roads, buildings and drawing.'],
 3:['Lines in the same plane that never meet. Parallel lines that are not vertical have equal slopes.','Lanes on a highway.','Design, engineering and graphing.']});
T(['perpendicular'],'parallel-perpendicular',{
 1:['Lines that cross to make a square corner (right angle).','The corner of a book or a plus sign.','Building, drawing and maps.'],
 3:['Lines that meet at 90°. If neither is vertical, their slopes multiply to −1.','Streets laid out in a grid.','Building, design and graphing.']});
T(['right angle','right angles'],'angles-measure',{
 1:['A square corner, exactly 90°.','The corner of a piece of paper.','Building, drawing and fitting furniture.']},{ev:'A right angle is not about right and wrong or right and left. It means a square corner.'});
T(['acute','acute angle'],'angles-measure',{
 1:['An angle smaller than a right angle, less than 90°.','A slice of pizza\'s pointy tip.','Drawing and sports angles.']});
T(['obtuse','obtuse angle'],'angles-measure',{
 1:['An angle bigger than a right angle but less than 180°.','A reclining chair leaning back.','Drawing and design.']});
T(['radius','radii'],'circles',{
 1:['The distance from the center of a circle to its edge.','A bicycle wheel spoke.','Circles, wheels and pizzas.'],
 2:['The distance from the center to any point on the circle. The diameter is 2 radii.','A dog on a leash tied to a post walks in a circle with that radius.','Wheels, phone signals and circle area.']});
T(['diameter','diameters'],'circles',{
 1:['A straight line across a circle, through the center.','The width of a pizza.','Pizzas, pipes and wheels.'],
 2:['The distance across a circle through the center; it is twice the radius.','Measuring across a basketball hoop.','Pizza sizes, pipes and wheels.']});
T(['circumference'],'circles',{
 2:['The distance around a circle. C = πd.','A running track around a circular field.','Tires, wheels and round tables.']});
T(['pi','π'],'circles',{
 2:['The number you get when you divide any circle\'s circumference by its diameter, about 3.14. It is written π.','Every circle, big or small, goes around about 3.14 times its width.','Circles, wheels, pizzas, planets.'],
 3:['An irrational number ≈ 3.14159, the ratio of circumference to diameter. π radians = 180°.','A constant that shows up everywhere round things or waves appear.','Engineering, physics and GPS.']});
T(['congruent'],'transform-shapes',{
 2:['Exactly the same shape and size, even if turned or flipped.','Two copies of the same puzzle piece.','Design, building and manufacturing.']});
T(['similar'],'transform-shapes',{
 2:['The same shape but not necessarily the same size. Matching angles are equal and side lengths are in the same ratio.','A photo and its enlargement.','Maps, models and shadows to find heights.']},{ev:'In everyday talk, similar means kind of alike. In geometry, it has an exact meaning: same shape, sides in one ratio.',only:['M']});
T(['translation','translations'],'transform-shapes',{
 2:['A slide: every point moves the same distance in the same direction.','Moving a game piece across the board without turning it.','Animation and game design.']},{ev:'In everyday talk, a translation changes one language into another. In geometry, it is a slide.'});
T(['reflection','reflections'],'transform-shapes',{
 2:['A flip over a line, like a mirror image.','Your reflection in a mirror.','Design, art and symmetrical logos.']});
T(['rotation','rotations'],'transform-shapes',{
 2:['A turn around a fixed point by an angle.','Turning a steering wheel.','Animation, games and machines.']});
T(['dilation','dilations'],'transform-shapes',{
 2:['A resize: stretching or shrinking a shape by a scale factor from a center point.','Pinch-zooming a photo on a tablet.','Zooming, projectors and maps.']},{ev:'Eye doctors dilate your pupils to make them bigger. In geometry, a dilation can make a shape bigger or smaller.'});
T(['prism','prisms'],'volume-prism',{
 1:['A solid with two matching ends and flat sides, like a box.','A cereal box, a Toblerone-style box.','Packing and building.'],
 2:['A 3D shape with two congruent parallel bases joined by rectangles. Volume = base area × height.','A loaf of bread: every slice is the same shape.','Packaging, buildings and fish tanks.']});
T(['net','nets'],'surface-area',{
 2:['A flat pattern that folds up into a 3D shape.','A flattened cardboard box.','Packaging design and crafts.']},{ev:'A net can also catch fish or score goals. In geometry, a net is a flat shape that folds into a solid.',only:['M']});
T(['surface area'],'surface-area',{
 2:['The total area of all the faces of a 3D shape.','The wrapping paper needed to cover a gift box.','Wrapping, painting and packaging.']});
T(['complementary'],'angle-relationships',{
 2:['Two angles that add up to 90°.','Two angles that together make a square corner.','Building and design.']},{ev:'Sounds like "compliment", but complementary angles complete a right angle.'});
T(['supplementary'],'angle-relationships',{
 2:['Two angles that add up to 180°, a straight line.','Two angles that together make a straight road.','Building and roof angles.']});
T(['vertical angles'],'angle-relationships',{
 2:['The angles across from each other when two lines cross. They are always equal.','The opposite gaps in a pair of open scissors.','Crossing roads and bridges.']},{ev:'Vertical usually means straight up and down. Vertical angles are opposite angles at a crossing, in any direction.'});
T(['hypotenuse'],'pythagorean',{
 2:['The longest side of a right triangle, across from the right angle.','A ladder leaning against a wall.','Ladders, ramps and TV screen sizes.'],
 3:['The side c in a² + b² = c², opposite the 90° angle.','The shortcut across a rectangular field.','Distance, navigation and construction.']});
T(['sine','cosine','tangent'],'right-triangle-trig',{
 3:['Ratios of sides in a right triangle: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.','Measuring how tall a tree is from its shadow.','Engineering, video games, music and navigation.']},{ev:'In everyday talk, a tangent is going off topic. In trigonometry, it is a ratio of sides.',only:['M']});

/* ---------- statistics and probability ---------- */
T(['mean'],'mean-median-mode',{
 2:['The average: add all the values and divide by how many there are.','Leveling stacks of blocks so every stack is the same height.','Grades, sports averages and game stats.'],
 3:['The sum of the data divided by the count. It is pulled toward outliers.','A balance point of the data.','Grades, finance and science.']},{ev:'In everyday talk, mean can mean unkind, or what a word means. In statistics, the mean is the average.',only:['S']});
T(['median','medians'],'mean-median-mode',{
 2:['The middle value when the data is put in order.','The kid in the middle when the class lines up by height.','House prices and salaries in the news.']},{ev:'A median is also the strip down the middle of a highway. In statistics, it is the middle value.',only:['S']});
T(['mode','modes'],'mean-median-mode',{
 2:['The value that shows up most often in data.','The most popular pizza topping in your class.','Surveys and polls.']},{ev:'In games, a mode is a way to play. In statistics, the mode is the most common value.',only:['S']});
T(['outlier','outliers'],'describe-distribution',{
 2:['A value that is far away from the rest of the data.','One giant pumpkin in a patch of small ones.','Spotting mistakes in data, and amazing sports records.']});
T(['quartile','quartiles','interquartile range','iqr'],'spread',{
 2:['Quartiles split ordered data into four equal parts. The interquartile range (IQR) is the gap between the first and third quartiles: the middle half.','Splitting a lineup into four equal groups.','Box plots and test score reports.']});
T(['mean absolute deviation','mad'],'spread',{
 2:['The average distance of the data values from the mean. Bigger means more spread out.','How far, on average, each player\'s score is from the team average.','Comparing how consistent two players are.']},{only:['S']});
T(['standard deviation'],'normal-distribution',{
 3:['A measure of spread: roughly the typical distance of values from the mean.','How much scores usually wobble around the average.','Test scores, quality control, and science.']});
T(['histogram','histograms'],'data-displays',{
 2:['A bar graph for number data grouped into ranges (bins), with no gaps between bars.','Counting kids by height in 10 cm groups.','Health charts and science data.']});
T(['box plot','box plots'],'data-displays',{
 2:['A graph that shows the five-number summary: minimum, first quartile, median, third quartile and maximum.','A quick sketch of where the middle half of the data lives.','Comparing two groups, like two classes\' scores.']});
T(['distribution','distributions'],'describe-distribution',{
 2:['How data is spread out: its shape, center and spread.','How the jelly beans are piled in each bin.','Test scores, sports stats and science.']},{only:['S']});
T(['sample','samples'],'sampling',{
 2:['A smaller group chosen from a bigger group to learn about the bigger group.','Tasting one spoonful to check the whole soup.','Polls, surveys and taste tests.']},{only:['S']});
T(['population','populations'],'sampling',{
 2:['The whole group you want to learn about.','Every student in your school, not just your class.','Surveys and polls.']},{ev:'Population usually means the people living in a place. In statistics, it is the whole group being studied, people or not.',only:['S']});
T(['biased'],'sampling',{
 2:['A sample is biased when it leans one way, so it does not fairly represent the whole group.','Asking only basketball players if basketball is the best sport.','Spotting unfair polls and misleading ads.']});
T(['probability','probabilities'],'probability',{
 1:['How likely something is to happen, from impossible to certain.','Flipping a coin: heads is just as likely as tails.','Games, weather forecasts and sports.'],
 2:['A number from 0 to 1 that tells how likely an event is. 0 is impossible, 1 is certain, 0.5 is equally likely.','A 70% chance of rain.','Games, weather and sports.'],
 3:['P(A) = favorable outcomes / possible outcomes, when outcomes are equally likely.','Odds of winning a raffle.','Insurance, medicine, games and AI.']});
T(['outcome','outcomes'],'probability',{
 2:['A possible result of an experiment, like rolling a 4 on a die.','Each way a game could end.','Games and predicting results.']},{only:['S']});
T(['sample space'],'compound-probability',{
 2:['The list of all possible outcomes.','Every possible combination of a pizza order.','Games and planning outfits.']});
T(['independent'],'compound-probability',{
 2:['Two events are independent when one doesn\'t change the chance of the other.','Two coin flips: the first doesn\'t affect the second.','Games and random draws.']},{only:['S']});
T(['scatter plot','scatter plots'],'scatter-plots',{
 2:['A graph of dots that shows pairs of data, to see if two things are related.','Plotting hours of practice against game scores.','Science projects and sports data.']});
T(['line of best fit','line of fit','trend line'],'scatter-plots',{
 2:['A straight line drawn through a scatter plot to show the trend.','The middle path through a cloud of dots.','Predictions in science and business.']});
T(['correlation'],'correlation',{
 3:['How strongly two variables move together. r is from −1 to 1.','Ice cream sales and temperature rise together.','Science, sports analytics and health studies.']});
T(['causation'],'correlation',{
 3:['When one thing actually makes another happen. Correlation alone does not prove causation.','Ice cream sales and sunburns rise together, but ice cream doesn\'t cause sunburn; summer causes both.','Judging news headlines and research claims.']});
T(['residual','residuals'],'residuals',{
 3:['Actual value minus predicted value: how far a point is from the line of fit.','How far your guess was off.','Checking predictions in science and business.']});
T(['relative frequency'],'two-way-tables',{
 2:['How often something happens compared with the total, as a fraction or percent.','8 out of 20 students like pizza best: 40%.','Survey results and sports stats.']});
T(['permutation','permutations'],'counting-arrangements',{
 3:['An arrangement where order matters. n! counts ways to order n things.','Passwords and podium places: 1st, 2nd, 3rd.','Passwords, rankings and scheduling.']});
T(['combination','combinations'],'counting-arrangements',{
 3:['A selection where order does not matter.','Choosing 3 toppings for a pizza.','Teams, lottery odds and menus.']},{ev:'A "combination lock" really uses a permutation, since order matters. In math, a combination ignores order.',only:['S']});

M.GLOSS=W;
const byId=new Map(W.map(w=>[w.id,w]));
M.term=id=>byId.get(id);

/* ---------- which level to show ---------- */
/* A student band (0 K–2, 1 3–5, 2 6–8, 3 Algebra 1, 4 Algebra 2) maps to level 0, 1, 2 or 3. */
M.bandLevel=b=>b==null?null:Math.min(3,b);
M.levelName=['grades K–2','grades 3–5','grades 6–8','high school'];
/* Picks the level closest to the one asked for: the nearest lower one, or else the lowest one there is. */
M.termLevel=(w,want)=>{const ks=Object.keys(w.L).map(Number).sort((a,b)=>a-b);if(want==null)return ks[0];let k=ks[0];for(const x of ks)if(x<=want)k=x;return k};
M.termLevels=w=>Object.keys(w.L).map(Number).sort((a,b)=>a-b);

/* ---------- finding the words in a guide's text ---------- */
let RE=null;const FORM=new Map();
function build(){const fs=[];for(const w of W)for(const f of w.f){const k=f.toLowerCase();if(!FORM.has(k)){FORM.set(k,w);fs.push(f)}}
  fs.sort((a,b)=>b.length-a.length);
  RE=new RegExp('(^|[^A-Za-z0-9-])('+fs.map(f=>f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![A-Za-z0-9])','gi')}
/* Wraps known words in already-escaped HTML text with a tappable button. Only the first use of each word
   in one block is marked, so a page is not covered in highlights. seen is a Set shared by one block. */
M.markTerms=(html,strand,seen)=>{if(!RE)build();seen=seen||new Set();
  return String(html).split(/(<[^>]*>|&[a-z#0-9]+;)/i).map((part,i)=>i%2?part:part.replace(RE,(all,pre,word)=>{
    const w=FORM.get(word.toLowerCase());if(!w||seen.has(w.id)||(w.only&&strand&&!w.only.includes(strand)))return all;
    seen.add(w.id);return `${pre}<button type="button" class="mTerm" data-m="term" data-w="${w.id}">${word}</button>`})).join('')};
M.findTerm=q=>{if(!RE)build();const k=String(q).trim().toLowerCase().replace(/\s+/g,' ').replace(/[?.!]+$/,'')
  .replace(/^(what'?s|what is|what are|what does|whats|define|definition of|meaning of|explain)\s+/,'').replace(/^(a|an|the)\s+/,'').replace(/\s+(mean|means)$/,'').trim();
  return FORM.get(k)||null};
})(typeof window!=='undefined'?window:globalThis);
