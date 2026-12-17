/* Countries for the Geography quizzes, written for HW-quest (Dec 2026).
   Row: Natural Earth 1:50m name | name shown | continents | capital | note shown with the capital (optional) | flags (optional).
   Flags: x = not in the Capitals quiz (no single agreed answer; the note is shown instead), p = partly recognized (neutral note shown).
   Continents: AF Africa, AS Asia, EU Europe, NA North America, SA South America, OC Oceania, AN Antarctica. Countries in two continents list both.
   Each capital was checked against a second source by tools/build-geo.js (see the report it prints). */
module.exports=`
Algeria|Algeria|AF|Algiers
Angola|Angola|AF|Luanda
Benin|Benin|AF|Porto-Novo|Cotonou is the biggest city and where most government offices are.
Botswana|Botswana|AF|Gaborone
Burkina Faso|Burkina Faso|AF|Ouagadougou
Burundi|Burundi|AF|Gitega|Gitega became the capital in 2019. Bujumbura is the biggest city.
Cameroon|Cameroon|AF|Yaoundé
Cabo Verde|Cabo Verde|AF|Praia
Central African Rep.|Central African Republic|AF|Bangui
Chad|Chad|AF|N'Djamena
Comoros|Comoros|AF|Moroni
Congo|Republic of the Congo|AF|Brazzaville
Dem. Rep. Congo|Democratic Republic of the Congo|AF|Kinshasa
Côte d'Ivoire|Côte d'Ivoire (Ivory Coast)|AF|Yamoussoukro|Abidjan is the biggest city and where most government offices are.
Djibouti|Djibouti|AF|Djibouti
Egypt|Egypt|AF|Cairo
Eq. Guinea|Equatorial Guinea|AF|Malabo|The government is moving to a new city, Ciudad de la Paz.|x
Eritrea|Eritrea|AF|Asmara
eSwatini|Eswatini|AF|Mbabane|Lobamba is the royal and law-making capital.
Ethiopia|Ethiopia|AF|Addis Ababa
Gabon|Gabon|AF|Libreville
Gambia|Gambia|AF|Banjul
Ghana|Ghana|AF|Accra
Guinea|Guinea|AF|Conakry
Guinea-Bissau|Guinea-Bissau|AF|Bissau
Kenya|Kenya|AF|Nairobi
Lesotho|Lesotho|AF|Maseru
Liberia|Liberia|AF|Monrovia
Libya|Libya|AF|Tripoli
Madagascar|Madagascar|AF|Antananarivo
Malawi|Malawi|AF|Lilongwe
Mali|Mali|AF|Bamako
Mauritania|Mauritania|AF|Nouakchott
Mauritius|Mauritius|AF|Port Louis
Morocco|Morocco|AF|Rabat
Mozambique|Mozambique|AF|Maputo
Namibia|Namibia|AF|Windhoek
Niger|Niger|AF|Niamey
Nigeria|Nigeria|AF|Abuja
Rwanda|Rwanda|AF|Kigali
São Tomé and Principe|São Tomé and Príncipe|AF|São Tomé
Senegal|Senegal|AF|Dakar
Seychelles|Seychelles|AF|Victoria
Sierra Leone|Sierra Leone|AF|Freetown
Somalia|Somalia|AF|Mogadishu
South Africa|South Africa|AF|Pretoria|South Africa has three capitals: Pretoria (government), Cape Town (lawmakers) and Bloemfontein (top courts).
S. Sudan|South Sudan|AF|Juba
Sudan|Sudan|AF|Khartoum|During the war that started in 2023, the government has worked from Port Sudan.
Tanzania|Tanzania|AF|Dodoma|Dar es Salaam is the biggest city.
Togo|Togo|AF|Lomé
Tunisia|Tunisia|AF|Tunis
Uganda|Uganda|AF|Kampala
Zambia|Zambia|AF|Lusaka
Zimbabwe|Zimbabwe|AF|Harare
Afghanistan|Afghanistan|AS|Kabul
Armenia|Armenia|AS|Yerevan
Azerbaijan|Azerbaijan|AS|Baku
Bahrain|Bahrain|AS|Manama
Bangladesh|Bangladesh|AS|Dhaka
Bhutan|Bhutan|AS|Thimphu
Brunei|Brunei|AS|Bandar Seri Begawan
Cambodia|Cambodia|AS|Phnom Penh
China|China|AS|Beijing
Cyprus|Cyprus|AS EU|Nicosia
Georgia|Georgia|AS|Tbilisi
India|India|AS|New Delhi
Indonesia|Indonesia|AS|Jakarta|A new capital, Nusantara, is being built on the island of Borneo.
Iran|Iran|AS|Tehran
Iraq|Iraq|AS|Baghdad
Israel|Israel|AS|Jerusalem|Israel names Jerusalem as its capital. Its status is disputed, and most countries keep their embassies in Tel Aviv.|x
Japan|Japan|AS|Tokyo
Jordan|Jordan|AS|Amman
Kazakhstan|Kazakhstan|AS|Astana
Kuwait|Kuwait|AS|Kuwait City
Kyrgyzstan|Kyrgyzstan|AS|Bishkek
Laos|Laos|AS|Vientiane
Lebanon|Lebanon|AS|Beirut
Malaysia|Malaysia|AS|Kuala Lumpur|Many government offices are in Putrajaya.
Maldives|Maldives|AS|Malé
Mongolia|Mongolia|AS|Ulaanbaatar
Myanmar|Myanmar|AS|Naypyidaw|Yangon is the biggest city and was the capital until 2006.
Nepal|Nepal|AS|Kathmandu
North Korea|North Korea|AS|Pyongyang
Oman|Oman|AS|Muscat
Pakistan|Pakistan|AS|Islamabad
Palestine|Palestine|AS|Ramallah|Palestine claims East Jerusalem as its capital. Its government offices are in Ramallah.|x p
Philippines|Philippines|AS|Manila
Qatar|Qatar|AS|Doha
Russia|Russia|EU AS|Moscow
Saudi Arabia|Saudi Arabia|AS|Riyadh
Singapore|Singapore|AS|Singapore
South Korea|South Korea|AS|Seoul
Sri Lanka|Sri Lanka|AS|Sri Jayawardenepura Kotte|Colombo is the biggest city and the business capital.
Syria|Syria|AS|Damascus
Taiwan|Taiwan|AS|Taipei||p
Tajikistan|Tajikistan|AS|Dushanbe
Thailand|Thailand|AS|Bangkok
Timor-Leste|Timor-Leste (East Timor)|AS|Dili
Turkey|Türkiye (Turkey)|EU AS|Ankara
Turkmenistan|Turkmenistan|AS|Ashgabat
United Arab Emirates|United Arab Emirates|AS|Abu Dhabi
Uzbekistan|Uzbekistan|AS|Tashkent
Vietnam|Vietnam|AS|Hanoi
Yemen|Yemen|AS|Sanaa|Since 2015 the government most countries recognize has worked from Aden.
Albania|Albania|EU|Tirana
Andorra|Andorra|EU|Andorra la Vella
Austria|Austria|EU|Vienna
Belarus|Belarus|EU|Minsk
Belgium|Belgium|EU|Brussels
Bosnia and Herz.|Bosnia and Herzegovina|EU|Sarajevo
Bulgaria|Bulgaria|EU|Sofia
Croatia|Croatia|EU|Zagreb
Czechia|Czechia (Czech Republic)|EU|Prague
Denmark|Denmark|EU|Copenhagen
Estonia|Estonia|EU|Tallinn
Finland|Finland|EU|Helsinki
France|France|EU|Paris
Germany|Germany|EU|Berlin
Greece|Greece|EU|Athens
Hungary|Hungary|EU|Budapest
Iceland|Iceland|EU|Reykjavík
Ireland|Ireland|EU|Dublin
Italy|Italy|EU|Rome
Kosovo|Kosovo|EU|Pristina||p
Latvia|Latvia|EU|Riga
Liechtenstein|Liechtenstein|EU|Vaduz
Lithuania|Lithuania|EU|Vilnius
Luxembourg|Luxembourg|EU|Luxembourg
Malta|Malta|EU|Valletta
Moldova|Moldova|EU|Chișinău
Monaco|Monaco|EU|Monaco
Montenegro|Montenegro|EU|Podgorica
Netherlands|Netherlands|EU|Amsterdam|The government and king work in The Hague.
Macedonia|North Macedonia|EU|Skopje
Norway|Norway|EU|Oslo
Poland|Poland|EU|Warsaw
Portugal|Portugal|EU|Lisbon
Romania|Romania|EU|Bucharest
San Marino|San Marino|EU|San Marino
Serbia|Serbia|EU|Belgrade
Slovakia|Slovakia|EU|Bratislava
Slovenia|Slovenia|EU|Ljubljana
Spain|Spain|EU|Madrid
Sweden|Sweden|EU|Stockholm
Switzerland|Switzerland|EU|Bern|Switzerland calls Bern its "federal city".
Ukraine|Ukraine|EU|Kyiv
United Kingdom|United Kingdom|EU|London
Vatican|Vatican City|EU|Vatican City|The smallest country in the world. It is not a UN member; it takes part as an observer.
Antigua and Barb.|Antigua and Barbuda|NA|Saint John's
Bahamas|Bahamas|NA|Nassau
Barbados|Barbados|NA|Bridgetown
Belize|Belize|NA|Belmopan
Canada|Canada|NA|Ottawa
Costa Rica|Costa Rica|NA|San José
Cuba|Cuba|NA|Havana
Dominica|Dominica|NA|Roseau
Dominican Rep.|Dominican Republic|NA|Santo Domingo
El Salvador|El Salvador|NA|San Salvador
Grenada|Grenada|NA|Saint George's
Guatemala|Guatemala|NA|Guatemala City
Haiti|Haiti|NA|Port-au-Prince
Honduras|Honduras|NA|Tegucigalpa
Jamaica|Jamaica|NA|Kingston
Mexico|Mexico|NA|Mexico City
Nicaragua|Nicaragua|NA|Managua
Panama|Panama|NA|Panama City
St. Kitts and Nevis|Saint Kitts and Nevis|NA|Basseterre
Saint Lucia|Saint Lucia|NA|Castries
St. Vin. and Gren.|Saint Vincent and the Grenadines|NA|Kingstown
Trinidad and Tobago|Trinidad and Tobago|NA|Port of Spain
United States of America|United States|NA|Washington, D.C.
Argentina|Argentina|SA|Buenos Aires
Bolivia|Bolivia|SA|Sucre|La Paz is where the government works.
Brazil|Brazil|SA|Brasília
Chile|Chile|SA|Santiago
Colombia|Colombia|SA|Bogotá
Ecuador|Ecuador|SA|Quito
Guyana|Guyana|SA|Georgetown
Paraguay|Paraguay|SA|Asunción
Peru|Peru|SA|Lima
Suriname|Suriname|SA|Paramaribo
Uruguay|Uruguay|SA|Montevideo
Venezuela|Venezuela|SA|Caracas
Australia|Australia|OC|Canberra
Fiji|Fiji|OC|Suva
Kiribati|Kiribati|OC|South Tarawa
Marshall Is.|Marshall Islands|OC|Majuro
Micronesia|Micronesia|OC|Palikir
Nauru|Nauru|OC|Yaren|Nauru has no official capital. Government offices are in the Yaren district.|x
New Zealand|New Zealand|OC|Wellington
Palau|Palau|OC|Ngerulmud
Papua New Guinea|Papua New Guinea|OC|Port Moresby
Samoa|Samoa|OC|Apia
Solomon Is.|Solomon Islands|OC|Honiara
Tonga|Tonga|OC|Nukuʻalofa
Tuvalu|Tuvalu|OC|Funafuti
Vanuatu|Vanuatu|OC|Port Vila
`.trim().split('\n').map(l=>{const [ne,n,ct,cap,note,fl]=l.split('|');return {ne,n,ct:ct.split(' '),cap,note:note||'',x:/x/.test(fl||''),p:/p/.test(fl||'')}});
/* Places drawn on the map that are not quiz answers: territories, and disputed areas (dz). */
module.exports.OTHER={
 NA:'Greenland|Puerto Rico|U.S. Virgin Is.|Anguilla|Cayman Is.|Bermuda|British Virgin Is.|Turks and Caicos Is.|Montserrat|St. Pierre and Miquelon|St-Martin|St-Barthélemy|Aruba|Curaçao|Sint Maarten',
 SA:'Falkland Is.|S. Geo. and the Is.',
 EU:'Jersey|Guernsey|Isle of Man|Åland|Faeroe Is.',
 AS:'Hong Kong|Macao|N. Cyprus|Siachen Glacier|Br. Indian Ocean Ter.',
 AF:'W. Sahara|Somaliland|Saint Helena',
 OC:'N. Mariana Is.|Guam|American Samoa|Pitcairn Is.|Niue|Cook Is.|Wallis and Futuna Is.|Fr. Polynesia|New Caledonia|Norfolk Island|Ashmore and Cartier Is.|Indian Ocean Ter.',
 AN:'Antarctica|Fr. S. Antarctic Lands|Heard I. and McDonald Is.'};
module.exports.DISPUTED={'W. Sahara':'Western Sahara: disputed between Morocco and the Sahrawi Republic (Polisario Front).','N. Cyprus':'Northern Cyprus: controlled by the Turkish Cypriot government, which only Türkiye recognizes. Cyprus claims it.','Somaliland':'Somaliland: governs itself and says it is independent. Somalia claims it, and very few countries recognize it.','Siachen Glacier':'Siachen Glacier: a high glacier claimed by both India and Pakistan. India controls most of it.'};
module.exports.PNOTE={Taiwan:'Taiwan governs itself. A small number of countries recognize it as a country; China claims it.',Kosovo:'Kosovo declared independence from Serbia in 2008. Many countries recognize it; Serbia and some others do not.',Palestine:'Most UN members recognize Palestine as a country, but some do not. It takes part in the UN as an observer, and its borders with Israel are disputed.'};
