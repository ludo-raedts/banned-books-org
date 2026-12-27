# Data Quality Dry Run

Run at: 2026-12-24T09:06:40.825Z

Drie buckets per record: `confident` (automatisch hoog vertrouwen), `default` (geïmporteerd, niets mis), `flagged` (minimaal één probleem).

## Books

Totaal: **37097**

| Bucket | Count | % |
|---|---:|---:|
| confident | 5810 | 15.7% |
| default | 26957 | 72.7% |
| flagged | 4330 | 11.7% |

### Confident books — sample (top 25 by score, oudste eerst)

| ID | Slug | Title | Auteur | Score | Signalen |
|---:|---|---|---|---:|---|
| 4 | 1984 | 1984 | George Orwell | 5/5 | canonical-id, bans:1v/30t/15c, sources:0v/37t, editorial-complete, author-legit |
| 5 | the-bluest-eye | The Bluest Eye | Toni Morrison | 5/5 | canonical-id, bans:2v/128t/2c, sources:2v/141t, editorial-complete, author-legit |
| 6 | the-satanic-verses | The Satanic Verses | Salman Rushdie | 5/5 | canonical-id, bans:7v/23t/22c, sources:1v/73t, editorial-complete, author-legit |
| 7 | and-tango-makes-three | And Tango Makes Three | Justin Richardson, Peter Parnell | 5/5 | canonical-id, bans:1v/26t/5c, sources:0v/29t, editorial-complete, author-legit |
| 8 | animal-farm | Animal Farm | George Orwell | 5/5 | canonical-id, bans:0v/18t/13c, sources:3v/30t, editorial-complete, author-legit |
| 9 | the-handmaids-tale | The Handmaid's Tale | Margaret Atwood | 5/5 | canonical-id, bans:3v/129t/3c, sources:0v/149t, editorial-complete, author-legit |
| 10 | lady-chatterleys-lover | Lady Chatterley's Lover | D.H. Lawrence | 5/5 | canonical-id, bans:3v/18t/15c, sources:0v/23t, editorial-complete, author-legit |
| 11 | the-da-vinci-code | The Da Vinci Code | Dan Brown | 5/5 | canonical-id, bans:1v/11t/10c, sources:0v/25t, editorial-complete, author-legit |
| 12 | brave-new-world | Brave New World | Aldous Huxley | 5/5 | canonical-id, bans:0v/48t/5c, sources:0v/55t, editorial-complete, author-legit |
| 13 | to-kill-a-mockingbird | To Kill a Mockingbird | Harper Lee | 5/5 | canonical-id, bans:0v/13t/2c, sources:2v/19t, editorial-complete, author-legit |
| 14 | the-catcher-in-the-rye | The Catcher in the Rye | J.D. Salinger | 5/5 | canonical-id, bans:1v/11t/3c, sources:1v/18t, editorial-complete, author-legit |
| 16 | of-mice-and-men | Of Mice and Men | John Steinbeck | 5/5 | canonical-id, bans:0v/8t/2c, sources:0v/9t, editorial-complete, author-legit |
| 17 | the-grapes-of-wrath | The Grapes of Wrath | John Steinbeck | 5/5 | canonical-id, bans:1v/7t/3c, sources:0v/10t, editorial-complete, author-legit |
| 18 | the-color-purple | The Color Purple | Alice Walker | 5/5 | canonical-id, bans:0v/72t/3c, sources:0v/80t, editorial-complete, author-legit |
| 19 | beloved | Beloved | Toni Morrison | 5/5 | canonical-id, bans:0v/89t/2c, sources:0v/100t, editorial-complete, author-legit |
| 20 | slaughterhouse-five | Slaughterhouse-Five | Kurt Vonnegut | 5/5 | canonical-id, bans:0v/66t/1c, sources:0v/72t, editorial-complete, author-legit |
| 21 | one-flew-over-the-cuckoos-nest | One Flew Over the Cuckoo's Nest | Ken Kesey | 5/5 | canonical-id, bans:0v/6t/1c, sources:0v/8t, editorial-complete, author-legit |
| 22 | a-clockwork-orange | A Clockwork Orange | Anthony Burgess | 5/5 | canonical-id, bans:3v/33t/1c, sources:1v/39t, editorial-complete, author-legit |
| 23 | the-lord-of-the-flies | The Lord of the Flies | William Golding | 5/5 | canonical-id, bans:0v/9t/3c, sources:3v/13t, editorial-complete, author-legit |
| 24 | fahrenheit-451 | Fahrenheit 451 | Ray Bradbury | 5/5 | canonical-id, bans:0v/6t/1c, sources:0v/10t, editorial-complete, author-legit |
| 25 | i-know-why-the-caged-bird-sings | I Know Why the Caged Bird Sings | Maya Angelou | 5/5 | canonical-id, bans:0v/61t/2c, sources:1v/67t, editorial-complete, author-legit |
| 26 | native-son | Native Son | Richard Wright | 5/5 | canonical-id, bans:0v/37t/1c, sources:0v/43t, editorial-complete, author-legit |
| 27 | the-diary-of-a-young-girl | The Diary of a Young Girl | Anne Frank | 5/5 | canonical-id, bans:0v/7t/3c, sources:0v/13t, editorial-complete, author-legit |
| 28 | the-hunger-games | The Hunger Games | Suzanne Collins | 5/5 | canonical-id, bans:0v/6t/1c, sources:0v/10t, editorial-complete, author-legit |
| 29 | the-perks-of-being-a-wallflower | The Perks of Being a Wallflower | Stephen Chbosky | 5/5 | canonical-id, bans:3v/159t/3c, sources:2v/176t, editorial-complete, author-legit |

### Flagged books — flag-frequentie

| Flag | Count |
|---|---:|
| only-placeholder-authors | 3714 |
| cover-placeholder | 573 |
| all-bans-unverified | 57 |
| ai-drafted-empty-desc | 9 |
| no-bans | 1 |

### Flagged books — sample (eerste 30)

| ID | Slug | Title | Auteur | Flags |
|---:|---|---|---|---|
| 72 | the-tin-drum | The Tin Drum | Günter Grass | all-bans-unverified |
| 88 | darkness-at-noon | Darkness at Noon | Arthur Koestler | all-bans-unverified |
| 158 | a-feast-for-the-seaweeds | A Feast for the Seaweeds | Haidar Haidar | cover-placeholder |
| 160 | 23-years | 23 Years: A Study of the Prophetic Career of Mohammad | Ali Dashti | cover-placeholder |
| 451 | jump-rope-readers-tangerine-series | Jump Rope Readers Tangerine Series | Katy Wischow | cover-placeholder |
| 609 | my-name-is-red | My Name Is Red | Orhan Pamuk | all-bans-unverified |
| 610 | endgame-ahmet-altan | Endgame | Ahmet Altan | all-bans-unverified |
| 611 | the-bastard-of-istanbul | The Bastard of Istanbul | Elif Şafak | all-bans-unverified |
| 612 | we-are-arrested | We Are Arrested | Can Dündar | all-bans-unverified |
| 613 | kurdistan-an-interstate-colony | Kurdistan: An Interstate Colony | İsmail Beşikçi | cover-placeholder |
| 614 | a-shameful-act | A Shameful Act: The Armenian Genocide and the Question of Turkish Responsibility | Taner Akçam | all-bans-unverified |
| 616 | in-the-name-of-honor | In the Name of Honor | Mukhtar Mai | all-bans-unverified |
| 617 | taseer-of-lahore | Taseer of Lahore | Jugnu Mohsin | cover-placeholder, all-bans-unverified |
| 619 | daring-to-drive | Daring to Drive | Manal al-Sharif | all-bans-unverified |
| 620 | fractured-destinies | Fractured Destinies | Rabai al-Madhoun | all-bans-unverified |
| 623 | woman-at-point-zero | Woman at Point Zero | Nawal El Saadawi | all-bans-unverified |
| 624 | the-hidden-face-of-eve | The Hidden Face of Eve | Nawal El Saadawi | all-bans-unverified |
| 625 | freedom-from-fear | Freedom from Fear | Aung San Suu Kyi | all-bans-unverified |
| 626 | the-voice-of-hope | The Voice of Hope | Aung San Suu Kyi | all-bans-unverified |
| 627 | prisoner-of-conscience-ma-thida | Prisoner of Conscience | Ma Thida | all-bans-unverified |
| 628 | not-out-of-hate | Not Out of Hate | Ma Ma Lay | all-bans-unverified |
| 632 | lee-kuan-yew-beliefs | Lee Kuan Yew: The Beliefs Behind the Man | Michael D. Barr | all-bans-unverified |
| 633 | my-side-of-history | My Side of History | Chin Peng | all-bans-unverified |
| 634 | the-best-of-jb-jeyaretnam | The Best of J. B. Jeyaretnam | J. B. Jeyaretnam | cover-placeholder, all-bans-unverified |
| 636 | a-month-and-a-day | A Month and a Day: A Detention Diary | Ken Saro-Wiwa | all-bans-unverified |
| 637 | there-was-a-country | There Was a Country | Chinua Achebe | all-bans-unverified |
| 639 | one-sentence-about-tyranny | One Sentence About Tyranny | Gyula Illyés | cover-placeholder |
| 641 | the-ukrainian-night | The Ukrainian Night | Marci Shore | all-bans-unverified |
| 643 | the-islamic-state-brief-intro | The Islamic State: A Brief Introduction | Charles Lister | all-bans-unverified |
| 644 | riot-days | Riot Days | Maria Alyokhina | all-bans-unverified |

### Default books — sample (eerste 20, om te zien wat in het midden valt)

| ID | Slug | Title | Auteur | Score | Welke signalen miste |
|---:|---|---|---|---:|---|
| 42 | flowers-for-algernon | Flowers for Algernon | Daniel Keyes | 4/5 | editorial |
| 54 | naked-lunch | Naked Lunch | William S. Burroughs | 4/5 | editorial |
| 77 | the-sound-and-the-fury | The Sound and the Fury | William Faulkner | 3/5 | bans, editorial |
| 78 | song-of-solomon | Song of Solomon | Toni Morrison | 4/5 | editorial |
| 79 | go-tell-it-on-the-mountain | Go Tell It on the Mountain | James Baldwin | 4/5 | editorial |
| 96 | the-house-of-the-spirits | The House of the Spirits | Isabel Allende | 4/5 | editorial |
| 104 | to-live-yu-hua | To Live | Yu Hua | 2/5 | canonical-id, bans, sources |
| 117 | myra-breckinridge | Myra Breckinridge | Gore Vidal | 2/5 | bans, sources, editorial |
| 129 | fight-club | Fight Club | Chuck Palahniuk | 4/5 | editorial |
| 144 | sophies-choice | Sophie's Choice | William Styron | 4/5 | editorial |
| 146 | soul-mountain | Soul Mountain | Gao Xingjian | 3/5 | bans, editorial |
| 156 | marriage-and-morals | Marriage and Morals | Bertrand Russell | 2/5 | bans, sources, editorial |
| 162 | an-area-of-darkness | An Area of Darkness | V. S. Naipaul | 2/5 | bans, sources, editorial |
| 187 | snow-falling-on-cedars | Snow Falling on Cedars | David Guterson | 4/5 | editorial |
| 190 | mother-courage-and-her-children | Mother Courage and Her Children | Bertolt Brecht | 2/5 | bans, sources, editorial |
| 200 | a-court-of-mist-and-fury | A Court of Mist and Fury | Sarah J. Maas | 4/5 | editorial |
| 205 | lucky-as | Lucky | Alice Sebold | 4/5 | canonical-id |
| 206 | perfect-eh | Perfect (EH) | Ellen Hopkins | 4/5 | editorial |
| 215 | mondays-not-coming | Monday's Not Coming | Tiffany D. Jackson | 3/5 | editorial, author-legit |
| 218 | shine | Shine | Lauren Myracle | 4/5 | editorial |

## Authors

Totaal: **22324**

| Bucket | Count | % |
|---|---:|---:|
| confident | 1476 | 6.6% |
| default | 20823 | 93.3% |
| flagged | 25 | 0.1% |

### Confident authors — sample (eerste 25)

| ID | Slug | Name | Books | Confident books | Signalen |
|---:|---|---|---:|---:|---|
| 5 | george-orwell | George Orwell | 6 | 5 | birth-year, bio, photo, confident-books:5, birth-country |
| 6 | toni-morrison | Toni Morrison | 9 | 7 | birth-year, bio, photo, confident-books:7, birth-country |
| 7 | salman-rushdie | Salman Rushdie | 4 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 8 | justin-richardson | Justin Richardson | 3 | 2 | birth-year, bio, confident-books:2, birth-country |
| 9 | peter-parnell | Peter Parnell | 1 | 1 | birth-year, bio, confident-books:1, birth-country |
| 10 | margaret-atwood | Margaret Atwood | 10 | 9 | birth-year, bio, photo, confident-books:9, birth-country |
| 11 | dh-lawrence | D.H. Lawrence | 4 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 12 | dan-brown | Dan Brown | 3 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 13 | aldous-huxley | Aldous Huxley | 9 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 15 | j-d-salinger | J.D. Salinger | 1 | 1 | birth-year, bio, photo, confident-books:1, birth-country |
| 16 | mark-twain | Mark Twain | 8 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 17 | john-steinbeck | John Steinbeck | 6 | 5 | birth-year, bio, photo, confident-books:5, birth-country |
| 18 | alice-walker | Alice Walker | 3 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 19 | kurt-vonnegut | Kurt Vonnegut | 7 | 5 | birth-year, bio, photo, confident-books:5, birth-country |
| 20 | ken-kesey | Ken Kesey | 2 | 2 | birth-year, bio, photo, confident-books:2, birth-country |
| 21 | anthony-burgess | Anthony Burgess | 2 | 1 | birth-year, bio, photo, confident-books:1, birth-country |
| 22 | william-golding | William Golding | 1 | 1 | birth-year, bio, photo, confident-books:1, birth-country |
| 23 | ray-bradbury | Ray Bradbury | 5 | 2 | birth-year, bio, photo, confident-books:2, birth-country |
| 24 | maya-angelou | Maya Angelou | 7 | 6 | birth-year, bio, photo, confident-books:6, birth-country |
| 25 | richard-wright | Richard Wright | 6 | 2 | birth-year, bio, photo, confident-books:2, birth-country |
| 27 | suzanne-collins | Suzanne Collins | 5 | 2 | birth-year, bio, photo, confident-books:2, birth-country |
| 28 | stephen-chbosky | Stephen Chbosky | 3 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 29 | laurie-halse-anderson | Laurie Halse Anderson | 10 | 7 | birth-year, bio, photo, confident-books:7, birth-country |
| 30 | khaled-hosseini | Khaled Hosseini | 4 | 3 | birth-year, bio, photo, confident-books:3, birth-country |
| 31 | philip-pullman | Philip Pullman | 10 | 4 | birth-year, bio, photo, confident-books:4, birth-country |

### Flagged authors — flag-frequentie

| Flag | Count |
|---|---:|
| no-books | 18 |
| placeholder | 7 |

### Flagged authors — sample (eerste 30)

| ID | Slug | Name | Books | Flags |
|---:|---|---|---:|---|
| 33 | anonymous | Anonymous | 3757 | placeholder |
| 97 | edna-st-vincent-millay | Edna St. Vincent Millay | 0 | no-books |
| 103 | nikolai-gogol | Nikolai Gogol | 0 | no-books |
| 107 | yevgenia-ginzburg | Yevgenia Ginzburg | 0 | no-books |
| 421 | unknown-author | Unknown | 1 | placeholder |
| 455 | various-authors | Various Authors | 87 | placeholder |
| 554 | peter-sotos | Peter Sotos | 0 | no-books |
| 692 | brian-hioe | Brian Hioe (ed.) | 0 | no-books |
| 1820 | no-further-information-available | No Further Information Available | 19 | placeholder |
| 4235 | no-further-information | No Further Information | 1 | placeholder |
| 4320 | theo-van-gogh | Theo van Gogh | 0 | no-books |
| 4391 | unknown | Unknown | 28 | placeholder |
| 4599 | david-hamilton | David Hamilton | 0 | no-books |
| 4611 | sade | Sade | 0 | no-books |
| 5785 | shahrnoosh-parsipour | Shahrnoosh Parsipour | 0 | no-books |
| 8062 | alfred-guillaume | Alfred Guillaume | 0 | no-books |
| 8176 | voon-ho-yin | Voon Ho Yin | 0 | no-books |
| 9281 | gaidar-arkadi | Gaidar, Arkadi | 0 | no-books |
| 9488 | roca-elena | Roca, Elena | 0 | no-books |
| 11773 | gottfried-feder | Gottfried Feder | 0 | no-books |
| 11782 | vladimir-dal | Vladimir Dal | 0 | no-books |
| 11795 | l-ron-hubbard | L. Ron Hubbard | 0 | no-books |
| 12340 | fido-nesti | Fido Nesti | 1 | placeholder |
| 18234 | area-madaras | Area Madaras | 0 | no-books |
| 19022 | family-health-productions | Family Health Productions | 0 | no-books |

## Canary checks

Zoek bekende titels op om te zien of de heuristiek ze in `confident` plaatst:

| Titel | Verdict | Score | Signalen / flags |
|---|---|---:|---|
| 1984 (1984) | confident | 5/5 | canonical-id, bans:1v/30t/15c, sources:0v/37t, editorial-complete, author-legit |
| Nineteen Eighty-Four | _niet gevonden_ | — | — |
| Animal Farm (animal-farm) | confident | 5/5 | canonical-id, bans:0v/18t/13c, sources:3v/30t, editorial-complete, author-legit |
| Brave New World (brave-new-world) | confident | 5/5 | canonical-id, bans:0v/48t/5c, sources:0v/55t, editorial-complete, author-legit |
| Lolita (lolita) | confident | 5/5 | canonical-id, bans:2v/28t/16c, sources:1v/45t, editorial-complete, author-legit |
| The Satanic Verses (the-satanic-verses) | confident | 5/5 | canonical-id, bans:7v/23t/22c, sources:1v/73t, editorial-complete, author-legit |
| To Kill a Mockingbird (to-kill-a-mockingbird) | confident | 5/5 | canonical-id, bans:0v/13t/2c, sources:2v/19t, editorial-complete, author-legit |
| Fahrenheit 451 (fahrenheit-451) | confident | 5/5 | canonical-id, bans:0v/6t/1c, sources:0v/10t, editorial-complete, author-legit |
| The Handmaid's Tale (the-handmaids-tale) | confident | 5/5 | canonical-id, bans:3v/129t/3c, sources:0v/149t, editorial-complete, author-legit |
| Ulysses (ulysses) | confident | 5/5 | canonical-id, bans:3v/17t/6c, sources:0v/23t, editorial-complete, author-legit |
| The Bible (the-bible) | confident | 3/5 | canonical-id, sources:0v/7t, editorial-complete |
| The Quran | _niet gevonden_ | — | — |
| One Thousand and One Nights (one-thousand-and-one-nights) | confident | 4/5 | canonical-id, bans:0v/3t/3c, sources:0v/7t, editorial-complete |
| Lysistrata (lysistrata) | confident | 4/5 | canonical-id, sources:0v/3t, editorial-complete, author-legit |
| Ars Amatoria (ars-amatoria) | confident | 3/5 | canonical-id, sources:0v/2t, editorial-complete |
