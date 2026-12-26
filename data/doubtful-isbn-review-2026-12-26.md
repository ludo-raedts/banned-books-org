# Voorstel: beoordeling van de twijfelgevallen (ISBN)

Datum: 2026-12-26. **Er is niets gewijzigd.** Bron: `data/wrong-isbn-proposal-2026-12-26.json`.

De 459 regels uit het eerdere voorstel zijn 442 unieke boeken (17 stonden in twee groepen).

| Oordeel | Boeken |
|---|---|
| ISBN wissen | 263 |
| ISBN behouden | 175 |
| Niet vast te stellen | 4 |

| Reden om te wissen | Boeken |
|---|---|
| Ander boek met (bijna) dezelfde titel | 158 |
| Studiegids, samenvatting of boek óver het werk | 54 |
| Boxset, verzamelbundel of omnibus | 27 |
| Verkeerd deel | 24 |

## Hoe beoordeeld

Per boek titel en auteur vergeleken met het Open Library-record; bij 60 onduidelijke gevallen de editie zelf opgehaald (uitgever, ondertitel, omvang), bij enkele ook op het web gezocht. Behouden zijn onder meer vertalingen, pseudoniemen (vooral pulpromans), mede-auteurs, illustratoren en vereenvoudigd geschreven namen. Het is een beoordeling op metadata; boeken zelf zijn niet ingezien.

## Wat toepassen zou doen

Van de 263 boeken hebben er 258 nu een ISBN, 201 een omslag, 202 een beschrijving en 4 een koopknop met hetzelfde ISBN. Bij 25 staat in `bookshop_isbn13` een ander ISBN; dat moet apart gecontroleerd worden. Voorstel: ISBN en die 4 koopknoppen wissen (met backup en vergrendeling), daarna omslagen en beschrijvingen op het oog nalopen en alleen de foute wissen.

## ISBN wissen

### Ander boek met (bijna) dezelfde titel (158)

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 189 | The Sleepwalkers | Stefan Zweig | 9780671694128 | The Sleepwalker (Fear Street) | Robert Lawrence Stine |
| 512 | Rainbow Trilogy | Alex Sanchez | 9780449620373 | Mary Stewart (The Great Romantic Trilogy) (The Hollow H | Mary Stewart |
| 587 | Requiem | Anna Akhmatova | 9782884749404 | Anna Akhmatova | Tatiana Victoroff |
| 646 | Explicit Material | Clive Hamilton | 9789004372818 | Explicit Material | Hanna B. Hölling, Francesca G. Bewe |
| 670 | Duffy | James Plunkett | 9780374418977 | Duffy and the Devil (Sunburst Book) | Harve Zemach, Margot Zemach |
| 700 | The Wire Harp | Wolf Biermann | 9780974312620 | Pathway | Cynthia Cathcart |
| 731 | Reborn | Forough Farrokhzad | 9780812513714 | The Dragon Reborn (The Wheel of Time, Book 3) | Robert Jordan |
| 796 | The Second Chechen War | Anna Politkovskaya | 9781874346326 | The second Chechen War | Anne Aldis, Strategic and Combat St |
| 855 | Politics for Everyone | Pham Doan Trang | 9789966218902 | Politics for everyone and by everyone | Oskar Wermter |
| 857 | Hoa Kiau | Pramoedya Ananta Toer | 9789793457659 | Keluarga | Insist Press |
| 863 | Stray Memories | Abdullah Al Busais | 9798579631442 | J. ComynsCarr | Alice VanSittart Carr |
| 872 | Rama Retold | Aubrey Menen | 9788189999261 | Rama | Anant Pai, Pratap Mulick |
| 980 | Hong Kong Nationalism | HKU Undergrad / HKUSU | 9798891138834 | Hong Kong | Daniel Tl Shek |
| 982 | I Am Not a Kid | Joshua Wong | 9780316117463 | I am not a short adult! | Marilyn Burns |
| 983 | I Am Not a Hero | Joshua Wong | 9781631837999 | I Am Not a Hero, I Am a Citizen | Brad Quinlin |
| 1003 | Abortion: Right or Wrong? | Dorothy Thurtle | 9780892650729 | Abortion Right or Wrong | Miley |
| 1013 | How to Prevent Pregnancy | G. Hardy | 9798847519328 | How to Prevent Unwanted Pregnancy | Kim J. Gibson |
| 1031 | Snatches and Lays | Simon Ffuckes | 9780548287439 | Doric Lays | John Crawford |
| 1057 | Islam Dan Teologi Pembebasan | Asghar Ali Engineer | 9789793216690 | Isu-isu Islam kontemporer | Katimin |
| 1058 | The Road To Muhammad | Jalaluddin Rakhmat | 9780614214765 | The Road to Mecca | Muhammad Asad |
| 1074 | Politics of a Police State | Pham Doan Trang | 9781891620027 | Fear no evil | Anatoly Shcharansky |
| 1142 | Once and Future | A. R. Capetta | 9781439508053 | Once and Future King | T. H. White |
| 1209 | Squad | Maggie Tokuda-Hall | 9780307592835 | A Visit from the Goon Squad | Jennifer Egan |
| 1335 | The Detour | S.A. Bodeen | 9780764212413 | Lost and Found: Finding Hope In The Detours Of Life | Sarah Jakes |
| 1372 | Calvin | J. R. Ford | 9780664222987 | Calvin's institutes | Jean Calvin |
| 1457 | Permanent Record | Mary H.K. Choi | 9781250778659 | Permanent Record | Edward Snowden |
| 1878 | Nothing Ever Happens Here | Sarah Hagger-Holt | 9780801554544 | Nothing Ever Happens Here | Carol Beach York |
| 1890 | Pride: An Inspirational History of the LGBTQ+ Community | Stella Caldwell | 9781783127016 | Have Pride | Grace Stewart, Sue Sanders |
| 1914 | Sexuality and Gender Identity | Hilary W. Poole | 9781281217356 | Handbook of Sexual and Gender Identity Disorders | David L. Rowland, Luca Incrocci |
| 1954 | The Wicked Bargain | Gabe Cole Novoa | 9780063023086 | A Wicked Bargain for the Duke | Megan Frampton |
| 1974 | White Privilege | M.T. Blakemore | 9780711265837 | Race Cars | Jenny Devenny |
| 2011 | Gray's Anatomy: The Anatomical Basis of Medicine and Surgery | Peter L. Williams | 9780681004214 | Gray's Anatomy | Henry Gray F.R.S., Henry Vandyke Ca |
| 2110 | Beowulf: A Graphic Novel | Gareth Hinds | 9781534301207 | Beowulf | Santiago García |
| 2421 | No Judgements | Meg Cabot | 9780349016481 | No Judgement | Lauren Oyler |
| 2724 | Behind the Mask | Edith Hall | 9780780780408 | Behind the Mask | Ruth Heller |
| 3026 | Equality & Diversity | Charlie Ogden | 9780230275584 | Sexuality Equality And Diversity | Diane Richardson |
| 3209 | Otherworldly | F.T. Lukens | 9780060739614 | The Otherworldlies | Jennifer Anne Kogler |
| 3226 | Racial Justice | Virginia Loh-Hagan | 9780190860554 | Rethinking Racial Justice | Andrew Valls |
| 3267 | The Deep Dark | Molly Knox Ostertag | 9780606246453 | Exploring the Deep, Dark Sea | Gail Gibbons |
| 3268 | The Diablo's Curse | Gabe Cole Novoa | 9780752851198 | Horrid Henry and the Mummy's Curse (Book & Cassette) | Francesca Simon, Tony Ross |
| 3275 | The Gay Rights Movement | Eric Braun | 9781508183082 | Early History of the Gay Rights Movement | Greg Baldino |
| 3358 | Human Trafficking | Kathryn Cullen-DuPont | 9781602179783 | Human trafficking | Thom Winckelmann |
| 3397 | Dragon Ball, Vol. 9 | Akira Toriyama | 9781974712366 | Dragon Ball Super, Vol. 9 | 鳥山明, Toyotarou |
| 3584 | I Accuse | Roger Delorus | 9780143417521 | I accuse ... | Jarnail Singh |
| 3585 | Watergate | Adnan al-Maluhi | 9781982139162 | Watergate | Garrett M. Graff |
| 3587 | The Lover | Ghassan Kanafani | 9780007377992 | The lover's dictionary | David Levithan, Jot Davies, Cassand |
| 3622 | Drug Use & the Family | Jo Martin | 9781422236031 | Drug Use and the Family | Michael Centore |
| 3626 | Drugs and Crime | Jeffery Shulman | 9781135129774 | Drugs and Crime | Philip Bean |
| 3766 | Islam: Signs, Symbols, and Stories | Cath Senker | 9781451722642 | Islam | Ross, E. Denison Sir |
| 3788 | Knowledge Genius!: A Quiz Encyclopedia to Boost Your Brain | DK | 9780744039597 | Animal Knowledge Genius | DK Publishing |
| 3808 | Life in Ancient Rome | Shilpa Mehta-Jones | 9781560063353 | Life in ancient Rome | Don Nardo |
| 3846 | Mesopotamia | Phillip Steele | 9780007145300 | Murder in Mesopotamia | Agatha Christie |
| 3933 | The Complete Book of Cats | Rosie Pilbeam | 9780385147071 | The complete book of cat care | Leon Fradley Whitney |
| 4002 | The Skeletal System | Edward Arnau | 9781503809994 | Skeletal System | Susan Heinrichs Gray |
| 4003 | The Spanish-American War | Kerry A. Graves | 9780836956177 | The Spanish-American War. | R. A. Alger |
| 4249 | Leonardo da Vinci: 1452-1519 | Peter Hohenstatt | 9780760726761 | Leonardo da Vinci, 1452-1519 | Frank ZolÌlner |
| 4257 | Magritte | Richard Calvocoressi | 9780810946804 | Magritte | Jose Maria Faerna |
| 4269 | Matisse | Gabriele Crepaldi | 9780486403946 | Matisse | Henri Matisse |
| 4299 | Pablo Picasso, A Retrospective | Pablo Picasso | 9781551560441 | Pablo Picasso | William S. Lieberman |
| 4303 | Paul Gaugin | Rene Huyghe | 9783775707442 | Paul Gauguin | Paul Gauguin |
| 4313 | Raphael | Bruno Santi | 9780810904323 | Raphael. | Raphael |
| 4331 | Salvador Dali | O.B. Duane | 9783822893166 | Salvador Dali 1904-1989 | Robert Descharnes |
| 4363 | The Art of Drag | Jake Hall | 9781932852752 | The Art Of Drag Kinging | Dante DiFranco |
| 4365 | The Art of Ukraine | Alisa Lozhkina | 9789663980423 | Mystet͡stvo Ukraïny ta diaspory | B. M. Tymkiv |
| 4453 | Yayoi Kusama | Yayoi Kusama | 9780960821037 | Yayoi Kusama | Alexandra Munroe |
| 4481 | Antipodes | Michelle Bacon | 9780140076127 | Antipodes. | David Malouf |
| 4513 | Daughter of Chaos | Sara Rees Brennan | 9780988340961 | Daughter of chaos | Jen McConnel |
| 4543 | H.G. Wells: The Invisible Man | Dobbs | 9780783815459 | The invisible man | H. G. Wells |
| 4547 | Have a Little Faith In Me | Sona Hartl | 9781493539697 | Have a Little Faith in Me | Seraphina Donavan, Wicked Muse, Lea |
| 4675 | Say You'll Remember Me | Katie McGarry | 9780349442839 | Say You'll Remember Me | Abby Jimenez |
| 4721 | Sword of Destiny | Andrzej Sapkowski | 9780425214404 | The Sword | Jean Johnson |
| 4737 | The Color of Water | Kim Dong Hwa | 9781594481925 | The color of water | James McBride |
| 4749 | The Drawing of the Three - The Prisoner | Robin Furth | 9781101975800 | The Drawing of the Three | Stephen King |
| 4781 | The Loners | Lex Thomas | 9780606005661 | The Loner | Ester Wier |
| 4970 | Gender Issues | Cindy Croft | 9781583912669 | Men, women, passion, and power | Marie Maguire |
| 4971 | Gender: Roles & Rights | Micah L. Issitt | 9780415804721 | Women's rights in the USA | Dorothy E. McBride |
| 5014 | Love Letters for Joy | Melissa See | 9781780721200 | For the Love of Letters | John O'Connell |
| 5028 | Monster of the Week | F.T. Lukens | 9780473204662 | Monster of the week | Michael Sands |
| 5112 | Social Change in the Twenty-First Century | Bethany Bryan | 9780814706619 | Pan-Africanism | Tajudeen Abdul-Raheem |
| 5160 | The fae keeper | H. E. Edgmon | 9781387745982 | Book of Fae | Mary Clare Emerine, Laura Lester |
| 5495 | Contemporary Art | John Glaves-Smith | 9780289703922 | Tatting | Irene Waller |
| 5699 | Karate | Tim O'Shei | 9780545103695 | The Karate Mouse (Geronimo Stilton) | Elisabetta Dami |
| 5767 | Medieval Art | Rachel A. H. Beckett | 9780813336817 | Medieval art | Marilyn Stokstad |
| 5801 | Near-Death Experiences | Michael Martin | 9780415914307 | The Near-Death Experience | Lee W. Bailey |
| 5865 | Rebecca | Daphne du Maurier | 9780582419377 | Rebecca | A. S. M. Ronaldson |
| 5929 | Tae Kwon Do | Tim O'Shei | 9780553169713 | Master of Tae Kwon Do (Choose Your Own Adventure #102) | Richard Brightfield |
| 5960 | The Early 20th Century | Larry McGinity | 9780786411511 | Nell Brinkley and the New Woman in the Early 20th Centu | Trina Robbins |
| 6288 | Kashmir Politics and Plebiscite | Abdul Gockhami Jabbar | 9780964684911 | The Kashmir dispute | Kashmiri American Council |
| 6314 | Korkai | Joe D'Cruz | 9788193001806 | Kalikēl̲u kor̲kai | Ti Paramēcuvari |
| 6320 | Who killed Gandhi | Lourenço de Salvador | 9780333182284 | Men Who Killed Gandhi | Manohar Malgonkar |
| 6322 | Building a Happy Family | Raageshwari Loomba Swaroop | 9798361196319 | Building a Happy Family | George A. Williams |
| 6324 | Hindu Heaven | Max Wylie | 9788120809710 | From the river of heaven | David Frawley |
| 6350 | Howl | Allen Ginsberg | 9780520240155 | American scream | Jonah Raskin |
| 6383 | Storytellers II | Boško Novaković | 9781597816434 | The Storytellers II | Richard, E Davis |
| 6391 | White Snow, Red Blood | Zhang Zhenglong | 9780688109134 | Snow white, blood red | Ellen Datlow, Terri Windling, Neil  |
| 6396 | The White Disease | Karel Čapek | 9781589266018 | White | Ted Dekker |
| 6502 | Oh! Calcutta! | Kenneth Tynan | 9781617745546 | Oh, Calcutta! | Peter Schickele |
| 6504 | Confessions of a Pimp | Nick G. as told to Jon Fowler | 9781453868041 | Confessions of a Paper Pimp | Sam Bauman |
| 6534 | Corinne ou l'Italie | Madame de Staël | 9782868782045 | Un deuil éclatant du bonheur | Jean-Pierre Perchellet |
| 6601 | Cease-Fire | Agha Babar | 9781146585309 | Cease Firing | Mary Johnston |
| 6615 | Hello World | Zhaoda Huang | 9781784163068 | Hello World | Hannah Fry |
| 6624 | Tiananmen | Morgan Chua | 9780316856935 | Tiananmen Papers | Andrew J. Nathan, E. Perry Link, Li |
| 6630 | Lonely Planet | Zhaoda Huang | 9781740594912 | Lonely Planet Korean Phrasebook | Jonathan Hilts-Park, Minkyoung Kim |
| 6659 | Posthumous works | Baruch Spinoza | 9781434488435 | Posthumous Works | Leo Tolstoy |
| 6662 | Ayesha | Kurt Frischler | 9798625050364 | Ayesha | H. Rider Haggard |
| 6680 | For the Rest of Our Lives | Dan Davin | 9780385532211 | We'll Be Here For the Rest of Our Lives | Paul Shaffer |
| 6683 | Industrial History in Wartime | Wal Hannington | 9780867849875 | The myth of wartime harmony and industrial relations in | Kosmas Tsokhas, Australian National |
| 6698 | Various works | Shen Congwen | 9781430474708 | Characteristics From The Writings Of John Henry Newman | John Henry Newman |
| 6715 | Yu zhong de Xianggang | Aiyi Wu | 9789882014930 | Bian yuan yu zhong xin: Lun Xianggang zuo yi xiao shuo  | Yongmei Zhang |
| 6723 | Deng bo ye | Zunzi | 9787501160822 | Shen mei shi ye zhong de xin wen chuan bo | Liping Deng |
| 6732 | Yi zhi cao yi dian lu | Chungou Yan | 9789578013018 | 一枝草, 一點露 | Samuel Chi |
| 6743 | Ping xing shi kong I. Li zu ben tu de guo ji shi ye | Xuhui Shen | 9789570525229 | Shi ji | Sima Qian, Burton Watson, 裴駰, 司馬貞,  |
| 6747 | Jiao xue xiao pin | Zhicheng Zhao | 9787534327414 | Zhong guo zhu ming te ji jiao shi jiao xue si xiang lu | Liu bin, Wu hui zhu |
| 6780 | Ma ma de hao bang shou | Zunzi, Xianggang Zhong wen da xue s | 9789867047663 | Ma ma shi hai zi zui hao de bang yang | Michele Borba |
| 6805 | Sheng gui Ying yu | Lianshan Han | 9787801718396 | Ying xiang yi sheng de jia ting jiao yu gui hua | Sang feng jie |
| 6808 | Xi Jinping jia shi | Shoucheng Ding | 9781936895311 | Xi Jinping de zhen mian mu | Lulu Li |
| 6812 | Chao shi hao jie mu | Zunzi, Xianggang Zhong wen da xue s | 9787510418518 | Hao fu mu sheng guo hao lao shi da quan ji | Tao Jing |
| 6817 | Mo sheng de Zhongguo ren | Meng Yang | 9787534011016 | Zhongguo xiang tu jian zhu | Luxiang Wang |
| 6818 | Wo men zai yi qi | Junyu Kuang | 9789867402165 | Wo yao wo men zai yi qi | Juqiannai. |
| 6821 | She yun xin li xue | Lo's Psychology | 9787121215124 | She ji xin li xue | Tian yun, Mao bin |
| 6849 | Ni quan jiao shi | Liangzhen | 9787510417269 | Wo bu shi jiao ni huai, ye bu shi jiao ni zha | Jianfan Fu |
| 6899 | Jiang shan wu xian | Hua Situ | 9787211047222 | 江山无限 | Zhouzi Fang |
| 6980 | Cheng zhi mi | Qidengsheng | 9789624912913 | Yun meng cheng zhi mi | Yi Huang |
| 7008 | Xi Jinping de xia yi bu | Sanyun Yang | 9781896642246 | San zhong quan hui zhi gui yi | Meifeng Wo |
| 7074 | Qi dai | Zhiying Li | 9780199446094 | Qi shi nian dai | Beidao |
| 7098 | Zhongguo qian ju | Changhai Guo | 9789571904139 | Shi jie ju shi yu Zhongguo wen hua | Qian, Mu |
| 7102 | Jiu qi ju chang | Zunzi | 9787514601688 | Jiu ju zhong de ying chou qian gui ze | Qi Long |
| 7112 | Gong min kang ming | Andrew., Kirk | 9789888249473 | Gong min kang ming san ju ren | Daniel S. K. Pang |
| 7133 | Niu niu yue yue | Zunzi, Chen, Ye | 9789866629280 | Niu yue | Xu, Zhizhong (guan guang) |
| 7150 | Bai bai Bali | Zunzi, Chen, Ye | 9789863423522 | Wo zai Bali zu ge jia | Beiji |
| 7157 | Zi ji de sheng yin | Zhiying Li | 9787538544213 | Xing fu cong ting jian zi ji de sheng yin kai shi | Guanzhaoyi Shang |
| 7160 | Zi li qiu jian : ming jiu ming, wu ming jiu li ming | Jiazhen Shao | 9787800984747 | Luo shi "san ge dai biao" de yao qiu, jian fu qi li shi | Zhong gong zhong yang zu zhi bu zhi |
| 7180 | Tian'an men yi jiu ba jiu nian | Lian he bao bian ji bu | 9789570901061 | Shen zhou bei ju di chen si | Yaoji Jin |
| 7187 | Tiao zhan yu zai sheng | Yu, Yingshi | 9787802176874 | Zhongguo fa yuan fu she she hui tiao jie zai Changning  | Tianlun Zhang, Yongqiang Sheng |
| 7189 | Gei nian qing ren de shi san xin nian | Zhiming Peng | 9789579279697 | Zhan xian zi ji, shen cai fei yang | Liu, Yong |
| 7195 | Di di | Hui Chen | 9780954455408 | Eachtra Phinocchio | Carlo Collodi, Enrico Mazzanti, Gio |
| 7204 | Zhonghua Renmin Gongheguo shi shi wu jiang | Dan Wang | 9787801184474 | "Zhonghua Renmin Gongheguo jian zhu fa" jiang hua | Min Shi |
| 7218 | Kang zheng zhe | Zhiyuan Xu | 9789578724372 | Zou zai shi dai ye lu shang de kang zheng zhe | Jianrong Lu |
| 7234 | Reverend Insanity | Gu Zhen Ren | 9798813904288 | Christina Reverend Insanity Hack | Christina Flesch |
| 7247 | Master Baiter | Troy Conway | 9798636093008 | Academe Master Baiter | Morgan Schell |
| 7253 | Over-exposure | Denis William Shirley | 9780131952096 | No Such Thing as Over-Exposure | Robert Slater |
| 7297 | Your Sex Drive | Robert Chartham | 9780062130792 | Woman code | Alisa Vitti |
| 7351 | War and the Labour Movement | Harry Pollitt | 9780751200720 | David Lloyd George and the British Labour Movement | Chris J. Wrigley |
| 7371 | Little Bill | Bill Cosby, Varnette P. Honeywood | 9780689843211 | Who's hiding, Little Bill? | Catherine Lukas |
| 7563 | Abortion | No Further Information Available | 9780116215611 | Abortion Statistics (Series AB) | Office for National Statistics |
| 8939 | Michelangelo Buonarotti | Richard Tames | 9780431104348 | Michelangelo Buonarotti | Sean Connolly |
| 9875 | Online Pornography | David E. Nelson | 9780737736588 | Online pornography | Emma Bernay, Emma Carlson Berne |
| 10903 | Awake | Anonymous, Ohsawa Arimasa | 9781723737039 | I Am Awake | Arty Anonymous |
| 12249 | Madonna Erotica | Madonna | 9780769207025 | Madonna - Erotica | Carol Cuellar |
| 14297 | The Crow | James O'Barr | 9798508380182 | Salvation of the Crow : Way to Come Back from Death | Brain Malander |
| 14301 | Becoming | Michelle Obama | 9781790610938 | Becoming Michelle Obama | Vincent Verret |
| 16436 | The Liberator | William Lloyd Garrison | 9780343222406 | The Liberator William Lloyd Garrison | Thomas, John L. |
| 16832 | Testament of Subhas Bose | Subhas Chandra Bose | 9788171563173 | The Selected Works of Subhas Chandra Bose, 1936-1946 | Ravindra Kumar |
| 16880 | Los hijos de Sánchez | Oscar Lewis | 9789681507213 | Los hijos de Sánchez de Oscar Lewis | Vicente Leñero |
| 18485 | The Essential Salvador Dali | Robert Goff | 9780517297247 | The World of Salvador Dali | Salvador Dalí |
| 19680 | Picasso | Gotthard Jedlicka | 9783905799095 | Pablo Picasso in Zürich, 1932 | S. Giedion, Piet Meyer |
| 22617 | Cancioneiro Popular | José Afonso | 9789724205953 | Olhos, coração e mãos no Cancioneiro popular português | Ana Paula Guimarães |
| 27350 | Kingdom hearts II. Volume 4 | Shiro Amano | 9781598166385 | Kingdom Hearts | Shiro Amano |

### Studiegids, samenvatting of boek óver het werk (54)

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 9 | The Handmaid's Tale | Margaret Atwood | 9781586635176 | Spark Notes | Ross Gregory Douthat, Selena Ward |
| 73 | Les Fleurs du Mal | Charles Baudelaire | 9782091807560 | Les fleurs du mal | Rince |
| 77 | The Sound and the Fury | William Faulkner | 9782200263911 | The sound and the fury, William Faulkner | Aurélie Guillain |
| 91 | Being and Nothingness | Jean-Paul Sartre | 9780226096971 | A Commentary on Jean-Paul Sartre's 'Being and Nothingne | Joseph S. Catalano |
| 106 | The God of Small Things | Arundhati Roy | 9782200263928 | The god of small things, Arundhati Roy | Emilienne Baneth-Nouailhetas |
| 108 | Tess of the d'Urbervilles | Thomas Hardy | 9780312090920 | Tess of the D'Urbervilles | Peter Widdowson |
| 125 | Persepolis | Marjane Satrapi | 9782356874764 | Persepolis | Barbara Laborde |
| 128 | The Things They Carried | Tim O'Brien | 9781604138733 | Tim O'Brien's The things they carried | Harold Bloom |
| 182 | Roll of Thunder, Hear My Cry | Mildred D. Taylor | 9780582237650 | Roll of thunder, hear my cry | Laura Gray |
| 505 | To All the Boys I've Loved Before | Jenny Han | 9780464782605 | Summary of to All the Boys I've Loved Before by Jenny H | Paul Adams / Bookhabits |
| 560 | Das Kapital | Karl Marx | 9789944989831 | Das Kapital Karl Marx | Francis Wheen |
| 562 | The Adventures of Huckleberry Finn | Mark Twain | 9781586633479 | The Adventures of Huckleberry Finn | Melissa Martin, Stephanie Pumphrey |
| 600 | Fifty Shades of Grey | E L James | 9781683782223 | Summary of Fifty Shades of Grey | Instaread Summaries |
| 762 | Sister Carrie | Theodore Dreiser | 9780805785548 | Sister Carrie, Theodore Dreiser's sociological tragedy | David E. E. Sloane |
| 777 | Don Quixote | Miguel de Cervantes | 9781411407312 | Don Quixote, Miguel de Cervantes | SparkNotes |
| 847 | El Eternauta | Héctor Germán Oesterheld | 9789879323014 | El eternauta | Roberto von Sprecher |
| 904 | Sozaboy | Ken Saro-Wiwa | 9789782460219 | Critical essays on Ken Saro-Wiwa's Sozaboy | Charles E. Nnolim |
| 954 | I, the Supreme | Augusto Roa Bastos | 9780826208880 | Augusto Roa Bastos's I the Supreme | Helene Carol Weldt-Basson |
| 984 | My Journeys for Food and Justice | Tanya Chan | 9781701182950 | Study Guide | SuperSummary |
| 1116 | The Wind-Up Bird Chronicle | Haruki Murakami | 9780826452399 | Haruki Murakami's The Wind-up Bird Chronicle | Matthew Strecher |
| 1145 | Home Body | Rupi Kaur | 9798590577729 | Home Body | joni padre |
| 1670 | Winter's Bone | Daniel Woodrell | 9781798517895 | Study Guide | SuperSummary |
| 2021 | The 5th Wave | Rick Yancey | 9781530306541 | Summary and Analysis | Scott Spencer |
| 2086 | I'm the Girl | Courtney Summers | 9798900343907 | Study Guide | SuperSummary |
| 2810 | The Casual Vacancy | J.K. Rowling | 9781479382309 | J. K. Rowling Harry Potter to the Casual Vacancy a JK R | A. McNamara |
| 2934 | Between the World and Me | Ta-Nehisi Coates | 9781635967722 | Summary, Analysis, and Review of Ta-Nehisi Coates's Bet | Start Publishing Notes |
| 3108 | I'm Still Here: Black Dignity in a World Made For Whiteness | Austin Channing Brown | 9780464953166 | Summary of I'm Still Here : Black Dignity in a World Ma | Paul Adams / BookHabits |
| 4442 | Velázquez | Rosa Giorgi | 9788487317743 | Velázquez | Diego Velázquez, D. Angulo Iniguez, |
| 4567 | I'm Glad My Mom Died | Jennette McCurdy | 9798350017038 | Summary of Jennette Mccurdy's I'm Glad My Mom Died | Irb Media |
| 5515 | Don't Tell a Soul | Kirsten Miller | 9798900342597 | Study Guide | SuperSummary |
| 5647 | Hillbilly Elegy: A Memoir of a Family and Culture in Crisis | J.D. Vance | 9781540884749 | Summary : Hillbilly Elegy by J. D. Vance | Learning Frenzy |
| 5825 | Out of My Mind | Sharon M. Draper | 9781548005733 | Student Workbook Out of My Mind Sharon M. Draper | John Pennington |
| 6360 | Why We Can't Wait | Martin Luther King Jr. | 9781351353618 | Analysis of Martin Luther King Jr. 's Why We Can't Wait | Jason Xidias |
| 6417 | Gossip Girl (series) | Cecily von Ziegesar | 9798745656408 | Gossip Girl Color by Number | Melanie Mckinney |
| 6676 | Traité de morale | Nicolas Malebranche | 9782711605262 | Nicolas Malebranche | M. Adam |
| 8779 | Killing Jesus: A History | Bill O'Reilly | 9781493666249 | Bill o'Reilly - Killing Jesus - a History | Jonathan Harchick |
| 8781 | Killing Reagan: The Violent Assault That Changed a Presidenc | Bill O'Reilly | 9781542708197 | Summary : Killing Reagan | 30 Flip |
| 9078 | Long Day's Journey Into Night | Eugene O'Neill | 9781839992513 | Finding the Way to 'Long Day's Journey into Night' | William Davies King |
| 9162 | Say You're One of Them | Uwem Akpan | 9783656666301 | Reception of Uwem Akpan's Say You're One of Them in Opr | Anna Poppen |
| 9229 | Disgrace | J.M. Coetzee | 9781441192905 | J. M. Coetzee's Disgrace | Andrew van der Vlies |
| 9236 | Heroes | Robert Cormier | 9781408270035 | Heroes Robert Cormier | Geoff Brookes |
| 9332 | Fifty Shades Darker | E L James | 9781388215552 | Summary of Fifty Shades Darker by E. L. James - Finish  | Onesitting Readsdigest |
| 9466 | Stone Fox | John Reynolder | 9781561370634 | Stone fox by John Reynolds Gardiner | Anne Troy |
| 10035 | I'll Be Gone in the Dark: One Woman's Obsessive Search for t | Michelle McNamara | 9780368408069 | Summary : Michelle Mcnamara's I'll Be Gone in the Dark | Sarah Fields |
| 10241 | Where'd You Go, Bernadette? | Maria Semple | 9781537692197 | Trivia : Where'd You Go, Bernadette | Trivion Books |
| 11807 | Sketches from Church History | S.M. Houghton | 9780851519524 | Sketches from Church History | Rebecca Frawley |
| 14295 | Why I'm No Longer Talking to White People About Race | Reni Eddo-Lodge | 9781669385257 | Summary of Reni Eddo-Lodge's Why I'm No Longer Talking  | Irb Media |
| 16457 | Institutes of the Christian Religion | John Calvin | 9780805492002 | Calvin's Institutes of the Christian religion. | Kirk Freeman, Mark Devries |
| 16737 | Cerromaior | Manuel da Fonseca | 9788522802074 | O herói problemático em Cerromaior | José Carlos Barcellos |
| 16738 | O Judeu | Bernardo Santareno | 9789721038967 | Bernardo Santareno, O judeu | Maria da Conceição Coelho |
| 16930 | Noaptea de Sânziene | Mircea Eliade | 9789733513414 | Noaptea de Sânziene de Mircea Eliade | Gheorghe Glodeanu |
| 17960 | An Indigenous Peoples' History of the United States | Roxanne Dunbar-Ortiz | 9781669386605 | Summary of Roxanne Dunbar-Ortiz's an Indigenous Peoples | Irb Media |
| 18357 | The 1619 Project: A New Origin Story | Nikole Hannah-Jones | 9798820779817 | Summary of the 1619 Project : | Joshua Gray |
| 26363 | The Tattooist of Auschwitz | Heather Morris | 9780368266966 | Summary : Heather Morris' the Tattooist of Auschwitz | Heather Morris, Heather Morris, Mor |

### Boxset, verzamelbundel of omnibus (27)

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 502 | Maus 1: A Survivor's Tale: My Father Bleeds History | Art Spiegelman | 9780679748403 | Maus Box Set | Art Spiegelman |
| 1158 | Assassination Classroom, Vol. 6 | Yūsei Matsui | 9781974710140 | Assassination Classroom Complete Box Set | 松井 優征 |
| 1411 | Fire Force, Vol. 1 | Atsushi Ohkubo | 9798888772584 | Fire Force Manga Box Set 1 (Vol. 1-6) | 大久保篤 |
| 2022 | The Complete Maus: A Survivor's Tale | Art Spiegelman | 9780241455166 | Maus I and II Paperback Box Set | Art Spiegelman |
| 2034 | Attack on Titan (Series, Title Not Specified) | Hajime Isayama | 9781632367006 | Attack on Titan Season 1 Part 2 Manga Box Set | 諫山創 |
| 3975 | The Legend of Drizzt, Vol. 3: Sojourn | Andrew Dabb | 9781932796667 | The Legend of Drizzt | R. A. Salvatore |
| 4573 | Jojo's Bizarre Adventure: Part 1 - Phantom Blood, Vol. 1 | Hirohiko Araki | 9789124109721 | Jojos Bizarre Adventure Part 1 | 荒木飛呂彦 |
| 4905 | She who Became the Sun | Shelley Parker-Chan | 9781637993033 | Radiant Emperor Duology Series, 2 Books Collection Set. | Parker-Chan |
| 6437 | Saga (series) | Brian K. Vaughan | 9781637994658 | Saga Series. 3 Books Collection Set. Vol. 1- Vol. 3 by  | Brian K. Vaughan |
| 7597 | Ranma 1/2 | Rumiko Takahashi | 9781637997307 | Ranma 1/2 (2-In-1 Edition) Vol. 1-12, 6 Books Collectio | 高橋留美子 |
| 8161 | Taltos | Anne Rice | 9780593725603 | Anne Rice's Mayfair Chronicles : 3-Book Boxed Set | Anne Rice |
| 8280 | How the Prince of Elfhame Learned to Hate Stories | Holly Black | 9781637998960 | Folk of the Air Series, 4 Books Collection Set, the Cru | Holly Black |
| 16554 | The Getaway | Jeff Kinney | 9789123622504 | diary of a wimpy kid collection 14 books set by jeff ki | Jeff Kinney |
| 24723 | The Cure | Terrance Crawford | 9781637997482 | Piggy Series, 5 Books Collection Set, Infected ,the Cur | Terrance Crawford |
| 24859 | A Light in the Flame: A Flesh and Fire Novel | Jennifer L. Armentrout | 9781637993460 | Flesh and Fire Novel. 3 Books Collection Set. a Shadow  | Jennifer L. Armentrout |
| 24874 | Angels in America | Tony Kushner | 9781559360982 | Angels in America Boxed Set | Tony Kushner, Tony Kushner |
| 25019 | Lore Olympus: Volume 1 | Rachel Smythe | 9780593725368 | Lore Olympus 3-Book Boxed Set | Rachel Smythe |
| 25023 | Lore Olympus: Volume 7 | Rachel Smythe | 9781637995648 | Lore Olympus Series Graphic Novel 7 Books Set (Volume 1 | Rachel Smythe |
| 25152 | The Fates Divide | Veronica Roth | 9780062895110 | Carve the Mark 2-Book Paperback Box Set: Carve the Mark | Veronica Roth |
| 25310 | Binding 13 (Boys of Tommen, Book 1) | Chloe Walsh | 9781637993071 | Boys of Tommen Series, 5 Books Collection Set. Binding  | Chloe Walsh |
| 26486 | Witch Hat Atelier Vol. 1 | Kamome Shirahama | 9781637997901 | Witch Hat Atelier Series Vol. 1-12, 12 Books Collection | 白浜鴎 [しらはまかもめ ; Kamome Shirahama] |
| 26563 | Attack on Titan, Vol 34 | Hajime Isayama | 9781646514939 | Attack on Titan Omnibus 12 (Vol. 33-34) | 諫山創 |
| 26631 | Kitchen Princess, Vol. 8 | Miyuki Kobayashi | 9781612620657 | Kitchen Princess Omnibus, Vol. 4 | Miyuki Kobayashi |
| 27076 | Champion (Legend #3) | Marie Lu | 9798897220960 | Legend Trilogy Series 3 Books Set - Legend, Prodigy, Ch | Marie Lu |
| 27116 | Daughter of smoke & bone /BK 1 | Laini Taylor | 9781955876247 | Daughter of Smoke & Bone Book Box Set | Laini Taylor, LitJoy Crate |
| 27352 | Kingdom Hearts. 4 | Shiro Amano | 9781598168082 | Kingdom Hearts Boxed Set--vols 1-4 | Shiro Amano |
| 27395 | Michael Vey: The Prisoner of Cell 25 | Richard Paul Evans | 9781637996515 | Michael Vey Series, 9 Books Set, the Prisoner of Cell 2 | Richard Paul Evans |

### Verkeerd deel (24)

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 1985 | Soul Eater, Vol. 14 | Atsushi Ohkubo | 9780759530485 | Soul Eater, Vol. 2 | Atsushi Ohkubo |
| 2676 | My Hero Academia: Origin, Vol. 5 | Kōhei Horikoshi | 9784088802640 | My Hero Academia, Vol. 1 | Kohei Horikoshi, Daruma Serveis Lin |
| 2964 | Cheeky Angel, Vol. 1 | Hiroyuki Nishimori | 9781421504483 | Cheeky Angel, Volume 14 (Cheeky Angel) | Hiroyuki Nishimori |
| 3392 | Dragon Ball, Vol. 4 | Akira Toriyama | 9781569314951 | Dragon Ball vol 13 | 鳥山明 |
| 4498 | Bleach, Vol. 8 | Tite Kubo | 9781421516035 | Bleach, Volume 24 | Tite Kubo |
| 4623 | My Hero Academia, Vigilantes Vol. 2 | Hideyuki Furuhashi | 9786555940510 | Vigilante: My Hero Academia Illegals vol. 05 | Hideyuki Furuhashi, Betten Court, K |
| 6526 | Principia | Emanuel Swedenborg | 9780548138731 | The Principia Or The First Principles Of Natural Things | Emanuel Swedenborg |
| 7605 | Bungo Stray Dogs | Kafka Asagiri | 9781975337148 | Bungo Stray Dogs | Neco Kanai, 朝霧カフカ, 春河３５ |
| 7809 | Guinness Book of World Records, 2023 | Craig Glenday | 9781913484118 | Guinness World Records 2022 | Guinness World Records |
| 8865 | Black Bird, Vol. 10 | Kanoko Sakurakōji | 9781421530666 | Black Bird Vol. 6 | Kanoko Sakurakoji |
| 23868 | A Game of Thrones: The Graphic Novel, Vol. 1 | George R. R. Martin | 9780440423225 | A Game Of Thrones The Graphic Novel Volume 2 | Daniel Abraham, George R. R. Martin |
| 24134 | The Vision of Escaflowne, Book 1 | Katsu Aki | 9781591824497 | The Vision of Escaflowne, Vol. 4 | Katsu Aki |
| 24547 | Fairy Tail, Vol. 3 | Hiro Mashima | 9798888771488 | Fairy Tail Omnibus 3 (Vol. 7-9) | Hiro Mashima |
| 26443 | Vampire Knight Vol. 14 | Matsuri Hino | 9781421576053 | Vampire Knight, Vol 19 | 樋野 まつり |
| 26568 | Attack on Titan, Vol 8 | Hajime Isayama | 9781646514892 | Attack on Titan Omnibus 8 (Vol. 22-24) | 諫山創 |
| 26596 | D. Gray-Man, Vol. 10 | Katsura Hoshino | 9781421515434 | D.Gray-man, Volume 8 | Hoshino Katsura |
| 26598 | D. Gray-Man, Vol. 13 | Katsura Hoshino | 9781421506241 | D.Gray-Man, Vol 2 | Hoshino Katsura |
| 26608 | D. Gray-Man, Vol. 9 | Katsura Hoshino | 9781421537733 | D.Gray-Man Volume 19 | Hoshino Katsura |
| 27308 | Inu Yasha ani-manga Vol. 24. Vol. 24 | Rumiko Takahashi | 9781415591765 | Inu Yasha ani-manga: Vol 6 | 高橋留美子 |
| 27317 | InuYasha ani-manga Vol. 2. Vol. 2 | Rumiko Takahashi | 9781591167976 | Inu Yasha ani-manga, Vol 9 | 高橋留美子 |
| 27391 | Max Ride: Ultimate Flight | Jody Houser | 9781302903336 | Max Ride | Marvel Comics |
| 27463 | Pokémon Black and White. Vol. 3 | Hidenori Kusaka | 9781421578361 | Pokemon Adventures Black & White, Vol. 7 | 日下秀憲 |
| 27561 | Star Wars: A New Hope Vol. 1 | Bruce Jones | 9781599616223 | Star Wars: Episode IV: A New Hope, Volume 2 | Bruce Jones |
| 28057 | Maximum Ride: The Manga, Vol. 6 | NaRae Lee | 9781536401073 | Maximum Ride Manga, Vol. 05 | NaRae Lee |

## Niet vast te stellen (voorstel: laten staan)

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 6958 | Bei zhuang di min yun | Fang Liangzhu | 9789623571241 | Bei zhuang di min yun | Tianquan Chen |
| 7044 | Bei xiao shi de Xianggang | Zhijian Qian | 9789863194927 | Bei xiao shi de Xianggang | Guangcheng Liu |
| 7551 | Teen Titans | DC Comics | 9781401203085 | Teen Titans | Geoff Johns |
| 28012 | The Canterbury Tales | Geraldine McCaughrean | 9780141366715 | Canterbury Tales | agustin leiva, Geoffrey Chaucer |

## Los hiervan: mogelijk foute auteur bij ons

Het ISBN lijkt goed, maar onze auteur niet. Niet gewijzigd; eerst apart controleren.

| id | Ons boek | Onze auteur | ISBN | ISBN is volgens Open Library | Auteur daar |
|---|---|---|---|---|---|
| 661 | Magnus Hirschfeld: A Portrait | Magnus Hirschfeld | 9780704325692 | Magnus Hirschfeld | Charlotte Wolff |
| 3492 | Boy v. Girl?: How Gender Shapes Who We Are, What We Want, an | Majorie Lisovskis | 9781575421049 | Boy V. Girl? | George, Ph.D. Abrahams, Sheila Ahlb |
| 5454 | Beliefs, Rituals, and Symbols of Ancient Greece and Rome | Jeffrey Talbot | 9781627125680 | Beliefs, Rituals, and Symbols of Ancient Greece and Rom | Dean Miller |
