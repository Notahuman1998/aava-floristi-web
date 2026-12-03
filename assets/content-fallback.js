/* Offline fallback mirror of data/*.json for file:// previews. */
window.AAVA_FALLBACK_CONTENT = {
  "meta": {
    "brandName": "Aava Floristi & Spa",
    "established": "Est. 2016",
    "legalName": "Tmi - Trian",
    "googleRating": "4.9 / 5",
    "phoneDisplay": "+358 40 123 4567",
    "addressLine": {
      "en": "[Insert Street Address Here], Finland",
      "fi": "[Lisää katuosoite tähän], Suomi"
    },
    "addressHint": {
      "en": "Update with exact street address and postcode before publishing.",
      "fi": "Lisää tarkka katuosoite ja postinumero ennen julkaisua."
    },
    "hours": [
      {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "open": "09:30",
        "close": "18:00",
        "day": {
          "en": "Monday - Friday",
          "fi": "Maanantai - Perjantai"
        }
      },
      {
        "days": [
          "Sat"
        ],
        "open": "10:00",
        "close": "16:00",
        "day": {
          "en": "Saturday",
          "fi": "Lauantai"
        }
      },
      {
        "days": [
          "Sun"
        ],
        "open": "11:00",
        "close": "15:00",
        "day": {
          "en": "Sunday",
          "fi": "Sunnuntai"
        }
      }
    ]
  },
  "campaignPopup": {
    "activeCampaign": "christmas",
    "presets": {
      "christmas": {
        "enabled": true,
        "showDelayMs": 1400,
        "heroBanner": {
          "enabled": true,
          "label": {
            "en": "Christmas Campaign",
            "fi": "Joulukampanja"
          },
          "text": {
            "en": "Holiday Amaryllis & Rose Bouquets paired with a Nail or Spa Gift Card, wrapped with silk ribbon in store.",
            "fi": "Joulun amaryllis- & ruusukimput yhdessä Kynsi- tai Spa-lahjakortin kanssa, valmiina paketoituna myymälästä."
          },
          "ctaLabel": {
            "en": "View Christmas Offer",
            "fi": "Katso joulutarjous"
          }
        },
        "popup": {
          "image": "/assets/images/christmas-campaign.jpg",
          "imageAlt": {
            "en": "Nordic Christmas bouquet of crimson roses, red amaryllis, and spruce tied with burgundy silk ribbon beside a gift card envelope",
            "fi": "Joulukimppu punaisista ruusuista, amarylliksestä ja havuista silkkirusetilla lahjakorttikuoren vieressä"
          },
          "title": {
            "en": "Christmas Bouquet & Spa Gift Card",
            "fi": "Joulun kukka- & Spa-lahjakortti"
          },
          "body": {
            "en": "Pre-order a festive amaryllis & crimson rose bouquet paired with a Gel Manicure, Spa Pedicure, or Relaxing Massage voucher. Beautifully gift-wrapped with warm kahvi while you wait.",
            "fi": "Tilaa ennakkoon juhlava amaryllis- ja ruusukimppu sekä kestolakkaus-, jalkahoito- tai hierontalahjakortti. Kauniisti lahjapaketoituna lämpimän kahvin kera."
          },
          "note": {
            "en": "Holiday pre-orders open now. Reserve early for Christmas week pickup.",
            "fi": "Joulun ennakkotilaukset ovat auki. Varaa noutoaika joulun pyhille hyvissä ajoin."
          },
          "ctaLabel": {
            "en": "Reserve Christmas Gift Card",
            "fi": "Varaa joululahjakortti"
          },
          "prefillService": "giftcard",
          "prefillNote": {
            "en": "Christmas Campaign request: Holiday Bouquet + Nail/Spa Gift Card. Preferred pickup date before Christmas: ",
            "fi": "Joulukampanjapyyntö: Joulukimppu + Kynsi-/Spa-lahjakortti. Toivottu noutopäivä ennen joulua: "
          }
        }
      },
      "mothers-day": {
        "enabled": true,
        "showDelayMs": 1400,
        "heroBanner": {
          "enabled": true,
          "label": {
            "en": "Mother's Day Offer",
            "fi": "Äitienpäivätarjous"
          },
          "text": {
            "en": "Reserve hand-tied Mother's Day roses paired with a relaxing Spa Pedicure or Gel Manicure voucher.",
            "fi": "Varaa äitienpäivän ruusukimppu yhdessä rentouttavan jalkahoidon tai kestolakkauksen lahjakortin kanssa."
          },
          "ctaLabel": {
            "en": "View Offer",
            "fi": "Katso tarjous"
          }
        },
        "popup": {
          "image": "/assets/images/celebrations-floral.jpg",
          "imageAlt": {
            "en": "Mother's Day garden rose bouquet tied with silk ribbon",
            "fi": "Äitienpäivän ruusukimppu silkkirusetilla"
          },
          "title": {
            "en": "Mother's Day 2-in-1 Gift Set",
            "fi": "Äitienpäivän 2-in-1 lahjasetti"
          },
          "body": {
            "en": "Surprise Mom with fresh hand-tied roses and a quiet Nail or Spa Gift Card from our studio. Ready for walk-in pickup or pre-order.",
            "fi": "Yllätä äiti tuoreella ruusukimpulla sekä rauhallisella Kynsi- tai Spa-lahjakortilla. Saatavilla ennakkotilauksella ja noudolla."
          },
          "note": {
            "en": "Pre-order early for Mother's Day weekend pickup.",
            "fi": "Tee ennakkotilaus ajoissa äitienpäiväviikonlopun noutoa varten."
          },
          "ctaLabel": {
            "en": "Reserve Mother's Day Set",
            "fi": "Varaa äitienpäivälahja"
          },
          "prefillService": "giftcard",
          "prefillNote": {
            "en": "Mother's Day 2-in-1 Gift Set inquiry: Bouquet + Nail/Spa Gift Card. Preferred pickup date: ",
            "fi": "Äitienpäivän 2-in-1 lahjasettipyyntö: Kukkakimppu + Kynsi-/Spa-lahjakortti. Toivottu noutopäivä: "
          }
        }
      },
      "seasonal-default": {
        "enabled": true,
        "showDelayMs": 1400,
        "heroBanner": {
          "enabled": false,
          "label": {
            "en": "Seasonal Offer",
            "fi": "Kausikampanja"
          },
          "text": {
            "en": "Pair any freshly wrapped seasonal bouquet with a Nail or Spa Gift Card in one visit.",
            "fi": "Yhdistä tuore kukkakimppu ja Kynsi- tai Spa-lahjakortti yhdellä käynnillä."
          },
          "ctaLabel": {
            "en": "See Offer",
            "fi": "Katso tarjous"
          }
        },
        "popup": {
          "image": "/assets/images/celebrations-floral.jpg",
          "imageAlt": {
            "en": "Seasonal bouquet with white and dusty-rose garden roses tied with silk ribbon",
            "fi": "Kausikimppu valkoisista ja roosan sävyisistä puutarharuusuista silkkirusetilla"
          },
          "title": {
            "en": "Seasonal Bouquet & Spa Gift Offer",
            "fi": "Kauden kukka- & Spa-lahjaidea"
          },
          "body": {
            "en": "Pair any freshly wrapped seasonal bouquet with a Gel Manicure, Spa Pedicure, or Massage voucher in one visit. Ready to pick up at our counter.",
            "fi": "Yhdistä tuore sidottu kukkakimppu sekä kestolakkaus-, jalkahoito- tai hierontalahjakortti yhdellä käynnillä. Valmiina noudettavaksi tiskiltämme."
          },
          "note": {
            "en": "Available for walk-in pickup or advance reservation at our counter.",
            "fi": "Saatavilla noudettavaksi tiskiltämme tai ennakkovarauksella."
          },
          "ctaLabel": {
            "en": "Build 2-in-1 Gift Card",
            "fi": "Kokoa 2-in-1 lahjakortti"
          },
          "prefillService": "giftcard",
          "prefillNote": {
            "en": "Interested in the Seasonal 2-in-1 Bouquet + Spa Gift Card offer. Preferred pickup date: ",
            "fi": "Kiinnostunut kauden 2-in-1 Kukkakimppu + Spa-lahjakortista. Toivottu noutopäivä: "
          }
        }
      }
    }
  },
  "folioTabs": [
    {
      "id": "bouquets",
      "label": {
        "en": "Bouquets",
        "fi": "Kimput"
      },
      "ledgerTitle": {
        "en": "Roses & Bouquets",
        "fi": "Ruusut & kimput"
      },
      "ledgerDetail": {
        "en": "25€ - 45€",
        "fi": "25€ - 45€"
      },
      "isPrice": true,
      "image": "/assets/images/roses-bouquet.jpg",
      "imageAlt": {
        "en": "Hand-tied crimson and berry-rose bouquet wrapped in matte craft paper",
        "fi": "Käsin sidottu punainen ja roosa ruusukimppu mattapaperissa"
      }
    },
    {
      "id": "tulips",
      "label": {
        "en": "Tulips",
        "fi": "Tulppaanit"
      },
      "ledgerTitle": {
        "en": "Seasonal Tulips",
        "fi": "Kauden tulppaanit"
      },
      "ledgerDetail": {
        "en": "Single stems & bundles",
        "fi": "Yksittäin & kimppuina"
      },
      "isPrice": false,
      "image": "/assets/images/tulips-spring.jpg",
      "imageAlt": {
        "en": "Seasonal rose, coral, and ivory tulips with violet lisianthus in clear glass",
        "fi": "Tuoreet tulppaanit ja violetit eustomat lasimaljakossa"
      }
    },
    {
      "id": "plants",
      "label": {
        "en": "Plants & Orchids",
        "fi": "Kasvit & orkideat"
      },
      "ledgerTitle": {
        "en": "Ficus & Orchids",
        "fi": "Ficus & orkideat"
      },
      "ledgerDetail": {
        "en": "Care tips included",
        "fi": "Hoito-ohjeet mukana"
      },
      "isPrice": false,
      "image": "/assets/images/ficus-plants.jpg",
      "imageAlt": {
        "en": "Ficus tree, Monstera, and white Phalaenopsis orchid in matte stoneware pots",
        "fi": "Ficus-puu, peikonlehti ja valkoinen orkidea keraamisissa ruukuissa"
      }
    }
  ],
  "flowers": [
    {
      "id": "roses",
      "categories": [
        "bouquets"
      ],
      "image": "/assets/images/roses-bouquet.jpg",
      "imageAlt": {
        "en": "Hand-tied bouquet of crimson, berry-rose, and blush roses wrapped in stone paper",
        "fi": "Käsin sidottu ruusukimppu vaaleanpunaisista ja punaisista ruusuista"
      },
      "title": {
        "en": "Roses & Hand-Tied Bouquets",
        "fi": "Ruusut & sidotut kimput"
      },
      "price": {
        "en": "25€ - 45€",
        "fi": "25€ - 45€"
      },
      "description": {
        "en": "Velvety red and pastel pink roses paired with carnations, baby's breath, and fresh greenery. Ready at the counter or tied while you wait.",
        "fi": "Samettisen punaisia ja vaaleanpunaisia ruusuja, neilikoita sekä tuoretta vihreää. Valmiina tiskiltä tai toiveidesi mukaan sidottuna."
      },
      "note": {
        "en": "Freshly wrapped in store",
        "fi": "Kauniisti paketoituna myymälässä"
      }
    },
    {
      "id": "tulips",
      "categories": [
        "bouquets"
      ],
      "image": "/assets/images/tulips-spring.jpg",
      "imageAlt": {
        "en": "Crisp seasonal tulips and purple lisianthus arranged in a clear glass vase",
        "fi": "Raikkaat tulppaanit ja violetit eustomat lasimaljakossa"
      },
      "title": {
        "en": "Seasonal Tulips & Lisianthus",
        "fi": "Raikkaat tulppaanit & eustomat"
      },
      "price": {
        "en": "Single stems & bundles",
        "fi": "Yksittäin & kimppuina"
      },
      "description": {
        "en": "Colorful tulips, violet lisianthus, and chrysanthemums conditioned every morning to brighten everyday Finnish tables.",
        "fi": "Värikkäät tulppaanit, violetit eustomat ja krysanteemit tuovat raikkautta arkeen ja maljakkoon."
      },
      "note": {
        "en": "Daily fresh buckets",
        "fi": "Päivittäin huolletut leikkokukat"
      }
    },
    {
      "id": "plants",
      "categories": [
        "plants"
      ],
      "image": "/assets/images/ficus-plants.jpg",
      "imageAlt": {
        "en": "Healthy Ficus tree, Monstera plant, and white Phalaenopsis orchid beside a window",
        "fi": "Elinvoimainen Ficus, peikonlehti ja valkoinen orkidea ikkunan ääressä"
      },
      "title": {
        "en": "Ficus, Monstera & Orchids",
        "fi": "Ficus, peikonlehti & orkideat"
      },
      "price": {
        "en": "In-store selection",
        "fi": "Myymälävalikoima"
      },
      "description": {
        "en": "Healthy Ficus trees, lush Monsteras, Anthuriums, and blooming Phalaenopsis orchids selected for long life indoors.",
        "fi": "Elinvoimaiset Ficus-kasvit, peikonlehdet, flamingokukat ja kukkivat orkideat pitkäaikaiseen vihreyteen."
      },
      "note": {
        "en": "Free care tips included",
        "fi": "Hoito-ohjeet kaupan päälle"
      }
    },
    {
      "id": "gifts",
      "categories": [
        "gifts"
      ],
      "image": "/assets/images/gifts-ceramics.jpg",
      "imageAlt": {
        "en": "Stoneware vase with ranunculus, plush teddy bear pick, and ribbon-tied greeting cards",
        "fi": "Keraaminen maljakko, suloinen nalle sekä nauhalla sidottuja onnittelukortteja"
      },
      "title": {
        "en": "Teddy Bear Picks, Cards & Vases",
        "fi": "Nallet, kortit & maljakot"
      },
      "price": {
        "en": "Gift add-ons",
        "fi": "Lahjalisät"
      },
      "description": {
        "en": "Finish any bouquet with heart-holding teddy bear picks, greeting cards, decorative ribbons, and ceramic pots.",
        "fi": "Viimeistele kukkakimppu suloisella sydän-nallella, onnittelukortilla, nauhoilla tai kauniilla suojaruukulla."
      },
      "note": {
        "en": "Pair with a Nail or Spa Gift Card",
        "fi": "Yhdistä Kynsi- tai Spa-lahjakorttiin"
      }
    },
    {
      "id": "celebrations",
      "categories": [
        "bouquets"
      ],
      "image": "/assets/images/celebrations-floral.jpg",
      "imageAlt": {
        "en": "Airy white and dusty-rose celebration bouquet finished with silk ribbon",
        "fi": "Juhlava valkoinen ja roosa kukkakimppu silkkirusetilla"
      },
      "title": {
        "en": "Celebrations, Graduations & Weddings",
        "fi": "Juhlakukat, valmistujaiset & häät"
      },
      "price": {
        "en": "Custom pre-order",
        "fi": "Ennakkotilauksesta"
      },
      "description": {
        "en": "From Mother's Day and graduation roses to wedding bouquets and sympathy arrangements, crafted with ten years of floristry.",
        "fi": "Äitienpäivä, valmistujaisruusut, hääkimput ja surusidonta yli kymmenen vuoden kokemuksella."
      },
      "note": {
        "en": "Pre-order by phone or in store",
        "fi": "Ennakkotilaukset puhelimitse tai myymälässä"
      }
    }
  ],
  "spa": {
    "heroImage": "/assets/images/nail-berry-kahvi.jpg",
    "heroImageAlt": {
      "en": "Glossy berry-burgundy manicured hands cradling a stoneware cup of warm coffee by candlelight",
      "fi": "Kiiltävät marjanpunaiset geelikynnet keraamisen kahvikupin ympärillä kynttilänvalossa"
    },
    "roomImage": "/assets/images/spa-massage-room.jpg",
    "roomImageAlt": {
      "en": "Serene Scandinavian spa corner with folded grey linen towels, botanical oil bottle, massage stones, and eucalyptus",
      "fi": "Rauhallinen skandinaavinen hoitohuone pellavapyyhkeineen, hierontaöljyineen ja eukalyptuksineen"
    },
    "studioImage": "/assets/images/nail-studio-corner.jpg",
    "studioImageAlt": {
      "en": "Candlelit Nordic manicure table at twilight with linen armrest, white ranunculus, and neutral gel polish bottles",
      "fi": "Kynttilänvaloinen kynsistudiopöytä pellavatyynyllä, valkoisilla leinikeillä ja neutraaleilla geelilakoilla"
    },
    "treatments": [
      {
        "id": "gel-nails",
        "serviceOption": "nails",
        "title": {
          "en": "Gel Nails & Extensions",
          "fi": "Rakennekynnet / Geelikynnet"
        },
        "shortTitle": {
          "en": "Gel Nails",
          "fi": "Geelikynnet"
        },
        "description": {
          "en": "Full new set or maintenance (Huolto) shaped to your style.",
          "fi": "Uudet rakennekynnet tai huolellinen geelikynsien huolto."
        },
        "price": "55€ - 75€"
      },
      {
        "id": "gel-manicure",
        "serviceOption": "nails",
        "title": {
          "en": "Gel Polish Manicure",
          "fi": "Kestolakkaus / Manikyyri"
        },
        "shortTitle": {
          "en": "Gel Manicure",
          "fi": "Kestolakkaus"
        },
        "description": {
          "en": "Cuticle care, precise nail shaping, and lasting glossy polish.",
          "fi": "Kynsien muotoilu, siistiminen ja pitkäkestoinen kiilto."
        },
        "price": "40€ - 50€"
      },
      {
        "id": "spa-pedicure",
        "serviceOption": "nails",
        "title": {
          "en": "Spa Pedicure",
          "fi": "Rentouttava Jalkahoito"
        },
        "shortTitle": {
          "en": "Spa Pedicure",
          "fi": "Jalkahoito"
        },
        "description": {
          "en": "Warm foot bath, skin care, relaxing foot massage, and polish.",
          "fi": "Lämmin jalkakylpy, ihonhoito, lakkaus ja rentouttava hieronta."
        },
        "price": "55€"
      },
      {
        "id": "spa-massage",
        "serviceOption": "spa",
        "title": {
          "en": "Relaxing Spa Massage",
          "fi": "Rentouttava Hieronta"
        },
        "shortTitle": {
          "en": "Massage",
          "fi": "Hieronta"
        },
        "description": {
          "en": "Unhurried back, neck, and shoulder release with botanical aroma oils.",
          "fi": "Selkä-, niska- ja hartiahieronta rauhoittavilla öljyillä."
        },
        "price": "45€ / 45 min"
      }
    ],
    "gallery": [
      {
        "id": "sheer-rose-almond",
        "category": "gel-nails",
        "serviceOption": "nails",
        "image": "/assets/images/nail-sheer-rose.jpg",
        "imageAlt": {
          "en": "Glossy sheer milky-rose almond gel nail extensions resting on warm linen beside a blush garden rose",
          "fi": "Kiiltävät maitoroosat mantelinmuotoiset geelikynnet pellavalla roosan ruusun vieressä"
        },
        "title": {
          "en": "Sheer Milky-Rose Almond",
          "fi": "Maitoroosa geelikynsi"
        },
        "caption": {
          "en": "Translucent milky-rose builder gel shaped into a soft almond silhouette with clean cuticle finish.",
          "fi": "Luonnollinen, läpikuultava maitoroosa rakennegeeli pehmeään mantelinmuotoon viilattuna."
        },
        "price": "55€ - 75€"
      },
      {
        "id": "nordic-micro-french",
        "category": "manicure",
        "serviceOption": "nails",
        "image": "/assets/images/nail-micro-french.jpg",
        "imageAlt": {
          "en": "Minimalist micro-French gel manicure holding a fresh sprig of silver-green eucalyptus",
          "fi": "Minimalistinen ranskalainen kestolakkaus tuoreen eukalyptuksen oksan kanssa"
        },
        "title": {
          "en": "Nordic Micro-French",
          "fi": "Hienostunut ranskalainen"
        },
        "caption": {
          "en": "Sheer blush base with whisper-thin ivory tips on natural short-medium oval nails.",
          "fi": "Luonnollinen vaaleanpunainen pohja ja erittäin siro norsunluunvalkoinen kärki luonnonkynnelle."
        },
        "price": "45€ - 55€"
      },
      {
        "id": "winter-berry-kahvi",
        "category": "manicure",
        "serviceOption": "nails",
        "image": "/assets/images/nail-berry-kahvi.jpg",
        "imageAlt": {
          "en": "Glossy deep berry-rose burgundy gel manicure cradling a stoneware cup of dark coffee by candlelight",
          "fi": "Kiiltävä tumma marjanpunainen kestolakkaus keraamisen kahvikupin ympärillä kynttilänvalossa"
        },
        "title": {
          "en": "Winter Berry & Kahvi",
          "fi": "Talven marjanpunainen"
        },
        "caption": {
          "en": "Rich glossy berry-burgundy gel polish paired with warm freshly brewed kahvi at our nail table.",
          "fi": "Täyteläinen ja kiiltävä marjanpunainen kestolakkaus, jonka aikana nautit lämpimän kupillisen kahvia."
        },
        "price": "40€ - 50€"
      },
      {
        "id": "glazed-champagne-pearl",
        "category": "gel-nails",
        "serviceOption": "nails",
        "image": "/assets/images/nail-pearl-glaze.jpg",
        "imageAlt": {
          "en": "Luminous glazed-pearl champagne gel extensions beside a linen towel and amber botanical cuticle oil",
          "fi": "Helmiäishohtoiset samppanjan sävyiset geelikynnet pellavapyyhkeen ja kynsinauhaöljyn vieressä"
        },
        "title": {
          "en": "Glazed Champagne Pearl",
          "fi": "Samppanjan helmiäiskiilto"
        },
        "caption": {
          "en": "Luminous satin-pearl glaze over sculpted extensions, finished with botanical cuticle oil.",
          "fi": "Kuulas helmiäishohde rakennekynnellä, viimeisteltynä ravitsevalla kasvipohjaisella kynsinauhaöljyllä."
        },
        "price": "60€ - 75€"
      },
      {
        "id": "botanical-spa-pedicure",
        "category": "pedicure-spa",
        "serviceOption": "nails",
        "image": "/assets/images/nail-spa-pedicure.jpg",
        "imageAlt": {
          "en": "Steaming ceramic foot bath filled with eucalyptus leaves and blush rose petals beside folded waffle linen towels",
          "fi": "Lämmin keraaminen jalkakylpy eukalyptuksen lehdillä ja ruusun terälehdillä pyyhkeiden vieressä"
        },
        "title": {
          "en": "Botanical Rose & Eucalyptus Pedicure",
          "fi": "Kasvikylpy & Rentouttava jalkahoito"
        },
        "caption": {
          "en": "Warm herbal soak with eucalyptus and rose petals, gentle skin care, soothing foot massage, and polish.",
          "fi": "Lämmin yrtti- ja ruusujalkakylpy, huolellinen ihonhoito, rentouttava hieronta ja siisti lakkaus."
        },
        "price": "55€"
      },
      {
        "id": "evening-nail-sanctuary",
        "category": "pedicure-spa",
        "serviceOption": "nails",
        "image": "/assets/images/nail-studio-corner.jpg",
        "imageAlt": {
          "en": "Warm oak manicure table at twilight with linen armrest, white ranunculus, and soft table lamp",
          "fi": "Tunnelmallinen puinen kynsistudiopöytä hämärän aikaan kukkien ja lämpimän valaisimen loisteessa"
        },
        "title": {
          "en": "Quiet Sanctuary Behind the Flowers",
          "fi": "Rauhallinen hoitonurkkaus kukkien takana"
        },
        "caption": {
          "en": "Unhurried one-to-one appointments surrounded by greenery, fresh flowers, and soft evening light.",
          "fi": "Kiireetön ja yksilöllinen hoitohetki viherkasvien, leikkokukkien ja rauhallisen tunnelman keskellä."
        },
        "price": "Walk-in & Booking"
      },
      {
        "id": "sheer-blush-kahvi-ritual",
        "category": "manicure",
        "serviceOption": "nails",
        "image": "/assets/images/nails-spa-kahvi.jpg",
        "imageAlt": {
          "en": "Sheer natural pink manicured hands holding a warm ceramic cup of coffee beside eucalyptus",
          "fi": "Luonnollisen vaaleanpunaiset geelikynnet lämpimän kahvikupin ja eukalyptuksen äärellä"
        },
        "title": {
          "en": "Natural Sheer Blush & Kahvi",
          "fi": "Luonnollinen roosa & kahvihetki"
        },
        "caption": {
          "en": "Clean everyday sheer pink manicure designed for effortless growth and lasting shine.",
          "fi": "Huoliteltu ja ajaton luonnollinen kestolakkaus, joka kasvaa siististi ja kestää arjessa."
        },
        "price": "40€ - 50€"
      },
      {
        "id": "quiet-spa-massage-room",
        "category": "pedicure-spa",
        "serviceOption": "spa",
        "image": "/assets/images/spa-massage-room.jpg",
        "imageAlt": {
          "en": "Calm Scandinavian spa room with folded grey linen towels, botanical aroma oil, massage stones, and eucalyptus",
          "fi": "Rauhallinen skandinaavinen hierontahuone pellavapyyhkeineen, hierontaöljyineen ja lämpimine kivineen"
        },
        "title": {
          "en": "Aroma Back, Neck & Shoulder Massage",
          "fi": "Aromahieronta selälle & hartioille"
        },
        "caption": {
          "en": "45 minutes of calm muscular tension release with botanical oils in our private back room.",
          "fi": "45 minuutin rauhoittava selkä-, niska- ja hartiahieronta luonnonöljyillä omassa hoitohuoneessamme."
        },
        "price": "45€ / 45 min"
      }
    ]
  },
  "giftBuilder": {
    "bouquets": [
      {
        "id": "rose-35",
        "price": 35,
        "label": {
          "en": "Roses (35€)",
          "fi": "Ruusut (35€)"
        }
      },
      {
        "id": "tulip-25",
        "price": 25,
        "label": {
          "en": "Tulip Bundle (25€)",
          "fi": "Tulppaanit (25€)"
        }
      },
      {
        "id": "grand-45",
        "price": 45,
        "label": {
          "en": "Grand Bouquet (45€)",
          "fi": "Juhlakimppu (45€)"
        }
      }
    ],
    "treatments": [
      {
        "id": "spa-pedicure",
        "price": 55,
        "serviceOption": "nails",
        "label": {
          "en": "Pedicure (55€)",
          "fi": "Jalkahoito (55€)"
        }
      },
      {
        "id": "gel-manicure",
        "price": 45,
        "serviceOption": "nails",
        "label": {
          "en": "Manicure (~45€)",
          "fi": "Manikyyri (~45€)"
        }
      },
      {
        "id": "gel-nails",
        "price": 65,
        "serviceOption": "nails",
        "label": {
          "en": "Gel Nails (~65€)",
          "fi": "Geelikynnet (~65€)"
        }
      },
      {
        "id": "spa-massage",
        "price": 45,
        "serviceOption": "spa",
        "label": {
          "en": "Massage (45€)",
          "fi": "Hieronta (45€)"
        }
      }
    ]
  },
  "story": {
    "image": "/assets/images/boutique-story.jpg",
    "imageAlt": {
      "en": "Sunlit interior of Aava Floristi & Spa with birch plant shelves, flower buckets, a white waving cat on the counter, and a pink Floristi wall sign",
      "fi": "Aava Floristi & Span valoisa myymälä: viherkasvihyllyt, tuoreita kukkaämpäreitä, valkoinen onnenkissa tiskillä ja pinkki Floristi-valokyltti"
    }
  }
};
