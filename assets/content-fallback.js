/* Offline fallback mirror of data/*.json for file:// previews.
 * On any live web host (Cloudflare Pages, Netlify, GitHub Pages, localhost),
 * assets/app.js fetches ./data/*.json directly so Pages CMS edits show immediately.
 */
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
    "enabled": true,
    "showDelayMs": 1400,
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
    "heroImage": "/assets/images/nails-spa-kahvi.jpg",
    "heroImageAlt": {
      "en": "Glossy sheer-rose manicured hands holding a stoneware cup of warm coffee beside eucalyptus",
      "fi": "Huolitellut geelikynnet lämpimän kahvikupin ja eukalyptuksen oksan äärellä"
    },
    "roomImage": "/assets/images/spa-massage-room.jpg",
    "roomImageAlt": {
      "en": "Serene Scandinavian spa corner with folded grey linen towels, botanical oil bottle, massage stones, and eucalyptus",
      "fi": "Rauhallinen skandinaavinen hoitohuone pellavapyyhkeineen, hierontaöljyineen ja eukalyptuksineen"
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
