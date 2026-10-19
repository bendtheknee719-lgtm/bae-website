/* =============================================================================
   BAE — CONTENT CONFIG
   -----------------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT TO UPDATE THE SITE.

   STILL TO FILL IN
   ----------------
   1. `title` — every card is currently "TRANSMISSION nn". Rename them to
      whatever the videos are actually called.
   2. `url`   — paste each post's TikTok/Instagram link. A card with a url
      becomes clickable; without one it still plays its preview on hover.

   Everything else is live: real handles, real email, real thumbnails and
   real hover clips, all generated from your uploads by
   `python tools/import-videos.py`.

   HOW A VIDEO SLOT WORKS
   ----------------------
   {
     title : 'TRANSMISSION 01',             // shown on the card
     tag    : 'BAE',                        // small label, top of card
     motif  : 'burst',                      // fallback artwork if the image 404s
     c1/c2  : '#FF2D7E' / '#7A4DFF',        // fallback artwork duotone
     poster : 'assets/img/videos/x.jpg',    // thumbnail, 405x720
     video  : 'assets/video/x.mp4',         // muted hover preview, 540x960
     url    : 'https://www.tiktok.com/…'    // link to the real post
   }

   The numbering below is fixed per source file, so you can reorder or move
   cards between TikTok and Instagram without the names shuffling:

     TRANSMISSION 01-06  = vertical 1-6      (9:16, shown full-bleed)
     TRANSMISSION 07-13  = landscape 1-7     (fitted on a blurred backdrop)

   motif options: burst · spiral · eye · bolt · orbit · tv · ring · drip · grid
============================================================================= */

window.BAE_CONTENT = {

  /* ---------------------------------------------------------------- SOCIAL */
  social: {
    tiktok: {
      handle: '@itsbaeai',
      url: 'https://www.tiktok.com/@itsbaeai',
      blurb: 'Strange transmissions and alternate realities. New drops land here first.'
    },
    instagram: {
      handle: '@its.bae.ok',
      url: 'https://www.instagram.com/its.bae.ok',
      blurb: 'The same strange transmissions, in reel form.'
    }
  },

  email: 'thebaestation@proton.me',

  /* ------------------------------------------------- HERO COLLAGE (10 max) */
  /* Thumbnails only — the collage is decoration, so it deliberately doesn't
     load video. Art direction (position, size, rotation, depth) lives in the
     CSS, keyed by slot order; swapping the content here keeps it intact.    */
  hero: [
    { title: 'TRANSMISSION 01', tag: 'BAE', motif: 'burst',  c1: '#FF2D7E', c2: '#7A4DFF',
      poster: 'assets/img/videos/vertical-1.jpg' },
    { title: 'TRANSMISSION 13', tag: 'BAE', motif: 'eye',    c1: '#19E7FF', c2: '#0B3B8C',
      poster: 'assets/img/videos/landscape-7.jpg' },
    { title: 'TRANSMISSION 05', tag: 'BAE', motif: 'bolt',   c1: '#CCFF00', c2: '#1B4D00',
      poster: 'assets/img/videos/vertical-5.jpg' },
    { title: 'TRANSMISSION 09', tag: 'BAE', motif: 'tv',     c1: '#FF7A1A', c2: '#7A1AFF',
      poster: 'assets/img/videos/landscape-3.jpg' },
    { title: 'TRANSMISSION 02', tag: 'BAE', motif: 'ring',   c1: '#FF2D7E', c2: '#19E7FF',
      poster: 'assets/img/videos/vertical-2.jpg' },
    { title: 'TRANSMISSION 07', tag: 'BAE', motif: 'spiral', c1: '#CCFF00', c2: '#FF2D7E',
      poster: 'assets/img/videos/landscape-1.jpg' },
    { title: 'TRANSMISSION 06', tag: 'BAE', motif: 'drip',   c1: '#7A4DFF', c2: '#19E7FF',
      poster: 'assets/img/videos/vertical-6.jpg' },
    { title: 'TRANSMISSION 11', tag: 'BAE', motif: 'orbit',  c1: '#19E7FF', c2: '#CCFF00',
      poster: 'assets/img/videos/landscape-5.jpg' },
    { title: 'TRANSMISSION 03', tag: 'BAE', motif: 'grid',   c1: '#FF7A1A', c2: '#FF2D7E',
      poster: 'assets/img/videos/vertical-3.jpg' },
    { title: 'TRANSMISSION 08', tag: 'BAE', motif: 'burst',  c1: '#CCFF00', c2: '#7A4DFF',
      poster: 'assets/img/videos/landscape-2.jpg' }
  ],

  /* --------------------------------------------------------- TIKTOK SHELF */
  tiktok: [
    { title : 'TRANSMISSION 01',
      tag   : 'BAE',
      motif : 'burst', c1: '#19E7FF', c2: '#FF2D7E',
      poster: 'assets/img/videos/vertical-1.jpg',
      video : 'assets/video/vertical-1.mp4',
      url   : ''          // <-- paste the post link
    },
    { title : 'TRANSMISSION 07',
      tag   : 'BAE',
      motif : 'eye', c1: '#FF2D7E', c2: '#0B1B4D',
      poster: 'assets/img/videos/landscape-1.jpg',
      video : 'assets/video/landscape-1.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 02',
      tag   : 'BAE',
      motif : 'bolt', c1: '#CCFF00', c2: '#0B3B4D',
      poster: 'assets/img/videos/vertical-2.jpg',
      video : 'assets/video/vertical-2.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 08',
      tag   : 'BAE',
      motif : 'tv', c1: '#19E7FF', c2: '#7A4DFF',
      poster: 'assets/img/videos/landscape-2.jpg',
      video : 'assets/video/landscape-2.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 03',
      tag   : 'BAE',
      motif : 'drip', c1: '#FF2D7E', c2: '#19E7FF',
      poster: 'assets/img/videos/vertical-3.jpg',
      video : 'assets/video/vertical-3.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 09',
      tag   : 'BAE',
      motif : 'grid', c1: '#CCFF00', c2: '#FF2D7E',
      poster: 'assets/img/videos/landscape-3.jpg',
      video : 'assets/video/landscape-3.mp4',
      url   : ''
    }
  ],

  /* ------------------------------------------------------ INSTAGRAM SHELF */
  instagram: [
    { title : 'TRANSMISSION 04',
      tag   : 'BAE',
      motif : 'ring', c1: '#FF7A1A', c2: '#FF2D7E',
      poster: 'assets/img/videos/vertical-4.jpg',
      video : 'assets/video/vertical-4.mp4',
      url   : ''          // <-- paste the post link
    },
    { title : 'TRANSMISSION 10',
      tag   : 'BAE',
      motif : 'orbit', c1: '#FF2D7E', c2: '#7A4DFF',
      poster: 'assets/img/videos/landscape-4.jpg',
      video : 'assets/video/landscape-4.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 05',
      tag   : 'BAE',
      motif : 'spiral', c1: '#FF7A1A', c2: '#7A1AFF',
      poster: 'assets/img/videos/vertical-5.jpg',
      video : 'assets/video/vertical-5.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 11',
      tag   : 'BAE',
      motif : 'burst', c1: '#FFC700', c2: '#FF2D7E',
      poster: 'assets/img/videos/landscape-5.jpg',
      video : 'assets/video/landscape-5.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 06',
      tag   : 'BAE',
      motif : 'eye', c1: '#FF2D7E', c2: '#3B0B4D',
      poster: 'assets/img/videos/vertical-6.jpg',
      video : 'assets/video/vertical-6.mp4',
      url   : ''
    },
    { title : 'TRANSMISSION 12',
      tag   : 'BAE',
      motif : 'tv', c1: '#FF7A1A', c2: '#19E7FF',
      poster: 'assets/img/videos/landscape-6.jpg',
      video : 'assets/video/landscape-6.mp4',
      url   : ''
    }
  ],

  /* ------------------------------------------- PITCH GENERATOR WORD LISTS */
  /* Used by the "Want your brand to go viral?" idea randomiser.            */
  pitch: {
    who:   ['your mascot', 'your founder', 'your product', 'your logo', 'your mail',
            'your app', 'your delivery van', 'your intern', 'your packaging'],
    what:  ['as an 80s action hero', 'in a courtroom drama', 'as a boy band',
            'in a nature documentary', 'as a dating show contestant',
            'in a heist movie', 'as a telenovela villain', 'in a cooking contest',
            'as a haunted VHS tape'],
    vibe:  ['narrated by a very serious man', 'with an unreasonable amount of lens flare',
            'but everyone is crying', 'in one unbroken shot', 'with a laugh track',
            'scored like a blockbuster', 'and it gets emotional', 'in glorious 240p']
  }
};
