# mimis.dev

Το προσωπικό site του Δημήτριου Νάκου: έργα, βιογραφικό και επικοινωνία, σε ελληνικά και αγγλικά.

Διεύθυνση: https://mimis.dev

## Αρχεία

| Αρχείο | Τι είναι |
|---|---|
| `index.html` | Αρχική |
| `projects.html` | Όλα τα έργα, με φίλτρα |
| `about.html` | Σπουδές και εμπειρία |
| `contact.html` | Στοιχεία και φόρμα (EmailJS) |
| `style.css` | Όλο το στιλ |
| `main.js` | Γλώσσα, μενού, φίλτρα, παράθυρα, φόρμα |
| `images/projects/` | Μία εικόνα ανά έργο, 1200×750 |

Στατικές σελίδες, χωρίς build. Δημοσιεύονται από το GitHub Pages.

## Γλώσσες

Τα ελληνικά γράφονται κανονικά στο HTML και τα αγγλικά στο `data-en` του ίδιου στοιχείου:

```html
<h2 data-en="Projects">Έργα</h2>
```

Για το κείμενο μιας εικόνας υπάρχει το `data-en-alt`.

## Νέο έργο

1. Βάλε την εικόνα στο `images/projects/`.
2. Αντέγραψε ένα `<article class="project">` στο `projects.html` και άλλαξε κείμενα και links.
3. Στο `data-area` γράψε `web`, `mobile`, `desktop` ή `iot`.

Οι αριθμοί στα φίλτρα και στην αρχική μετριούνται μόνοι τους από το `projects.html`.

## Αριθμοί που αλλάζουν μόνοι τους

- **Χρονολογία** στο υποσέλιδο (`data-year`): η τρέχουσα.
- **Έργα** (`data-count`): όσα `<article>` υπάρχουν στο `projects.html`.
- **Έτη εμπειρίας** (`data-years-since` στο `index.html`): ένα παραπάνω κάθε 1η Δεκεμβρίου. Για άλλον αριθμό άλλαξε την ημερομηνία.

## Επικοινωνία

dimitriosnakos.g@gmail.com, [LinkedIn](https://www.linkedin.com/in/dimitrios-nakos-a669022a9/), [GitHub](https://github.com/Mimisnak)

© 2026 Dimitrios Nakos. All rights reserved.
