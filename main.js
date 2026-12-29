// Γλώσσα: τα ελληνικά είναι γραμμένα στο HTML, τα αγγλικά στο data-en του ίδιου στοιχείου.
// Για alt, aria-label και content υπάρχουν τα data-en-alt, data-en-aria-label, data-en-content.
const LANG_KEY = 'portfolio-lang';
const TRANSLATED_ATTRIBUTES = ['alt', 'aria-label', 'content'];

function readSavedLanguage() {
    try {
        return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'el';
    } catch {
        return 'el';
    }
}

let language = readSavedLanguage();
const texts = [...document.querySelectorAll('[data-en]')].map((element) => ({
    element,
    el: element.textContent,
    en: element.dataset.en,
}));
const attributes = TRANSLATED_ATTRIBUTES.flatMap((name) =>
    [...document.querySelectorAll(`[data-en-${name}]`)].map((element) => ({
        element,
        name,
        el: element.getAttribute(name),
        en: element.getAttribute(`data-en-${name}`),
    }))
);

function applyLanguage() {
    document.documentElement.lang = language;
    texts.forEach((item) => { item.element.textContent = item[language]; });
    attributes.forEach((item) => item.element.setAttribute(item.name, item[language]));
    document.dispatchEvent(new Event('site:language'));
}

if (language === 'en') applyLanguage();

document.querySelector('.lang-toggle').addEventListener('click', () => {
    language = language === 'el' ? 'en' : 'el';
    try {
        localStorage.setItem(LANG_KEY, language);
    } catch {
        // Χωρίς αποθήκευση η επιλογή ισχύει μόνο για αυτή τη σελίδα.
    }
    applyLanguage();
});

// Αριθμοί που ενημερώνονται μόνοι τους. Ό,τι γράφει το HTML μένει αν κάτι δεν φορτώσει.
const today = new Date();

document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = today.getFullYear();
});

document.querySelectorAll('[data-years-since]').forEach((element) => {
    const start = new Date(element.dataset.yearsSince);
    const anniversary = new Date(today.getFullYear(), start.getMonth(), start.getDate());
    element.textContent = today.getFullYear() - start.getFullYear() - (today < anniversary ? 1 : 0);
});

// Τα έργα μετριούνται από το projects.html, οπότε αρκεί να προστεθεί εκεί ένα <article>.
function updateProjectCounts(page) {
    const areas = [...page.querySelectorAll('.project[data-area]')].map((project) => project.dataset.area.split(' '));
    if (!areas.length) return;
    document.querySelectorAll('[data-count]').forEach((element) => {
        const area = element.dataset.count;
        element.textContent = area === 'all' ? areas.length : areas.filter((list) => list.includes(area)).length;
    });
}

if (document.querySelector('.project[data-area]')) {
    updateProjectCounts(document);
} else if (document.querySelector('[data-count]')) {
    fetch('projects.html')
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.status))))
        .then((html) => updateProjectCounts(new DOMParser().parseFromString(html, 'text/html')))
        .catch((error) => console.warn('Project count not updated', error));
}

// Μενού στο κινητό
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');

function setMenu(open) {
    siteNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setMenu(!siteNav.classList.contains('open')));
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteNav.classList.contains('open')) {
        setMenu(false);
        menuToggle.focus();
    }
});

// Φίλτρα στη σελίδα έργων
const filterButtons = [...document.querySelectorAll('.filters button')];
const filteredProjects = [...document.querySelectorAll('.project[data-area]')];

function showArea(area) {
    filterButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === area));
    });
    filteredProjects.forEach((project) => {
        project.hidden = area !== 'all' && !project.dataset.area.split(' ').includes(area);
    });
}

filterButtons.forEach((button) => {
    button.addEventListener('click', () => showArea(button.dataset.filter));
});

const requestedArea = location.hash.slice(1);
if (filterButtons.some((button) => button.dataset.filter === requestedArea)) showArea(requestedArea);

// Τιμές: γράφονται μόνο στα data-price του services.html
const grouping = { useGrouping: 'always' };
const money = (amount) => (language === 'el' ? `${amount.toLocaleString('el-GR', grouping)} €` : `€${amount.toLocaleString('en-GB', grouping)}`);
const startingPrices = {};

function showStartingPrices() {
    document.querySelectorAll('[data-from]').forEach((element) => {
        const price = startingPrices[element.dataset.from];
        if (price) element.textContent = language === 'el' ? `από ${money(price)}` : `from ${money(price)}`;
    });
}

function readStartingPrices(page) {
    page.querySelectorAll('input[name="service"]').forEach((input) => {
        startingPrices[input.value] = Number(input.dataset.price);
    });
    showStartingPrices();
}

const estimator = document.getElementById('estimator');

if (estimator) {
    readStartingPrices(document);
} else if (document.querySelector('[data-from]')) {
    fetch('services.html')
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.status))))
        .then((html) => readStartingPrices(new DOMParser().parseFromString(html, 'text/html')))
        .catch((error) => console.warn('Prices not updated', error));
}

document.addEventListener('site:language', showStartingPrices);

// Υπολογισμός ενδεικτικού κόστους
if (estimator) {
    const MARGIN = 1.25; // το πάνω όριο της εκτίμησης
    const ESTIMATE_KEY = 'portfolio-estimate';
    const groups = [...estimator.querySelectorAll('[data-service]')];
    const words = {
        el: { to: 'έως', about: 'Ενδιαφέρομαι για', extras: 'Επιλογές', cost: 'Ενδεικτικό κόστος' },
        en: { to: 'to', about: 'I am interested in', extras: 'Options', cost: 'Indicative cost' },
    };
    const range = (low) => `${money(low)} ${words[language].to} ${money(Math.ceil((low * MARGIN) / 10) * 10)}`;

    function readEstimate() {
        const service = estimator.elements.service;
        const chosen = [...service].find((input) => input.checked);
        const lines = [{ label: chosen.closest('.choice').querySelector('strong').textContent, price: Number(chosen.dataset.price) }];
        const group = groups.find((item) => item.dataset.service === chosen.value);
        group.querySelectorAll('input').forEach((input) => {
            const label = input.closest('.choice').querySelector('[data-en]').textContent;
            const each = Number(input.dataset.price);
            if (input.type === 'checkbox') {
                if (input.checked) lines.push({ label, price: each });
                return;
            }
            const count = Math.min(Number(input.max), Math.max(0, Math.floor(Number(input.value) || 0)));
            if (count) lines.push({ label: `${label} (${count})`, price: each * count });
        });
        return { service: chosen.value, lines, total: lines.reduce((sum, line) => sum + line.price, 0) };
    }

    function showEstimate() {
        const estimate = readEstimate();
        groups.forEach((group) => { group.hidden = group.dataset.service !== estimate.service; });
        document.getElementById('estimateTotal').textContent = range(estimate.total);
        document.getElementById('estimateLines').replaceChildren(...estimate.lines.map((line) => {
            const item = document.createElement('li');
            [line.label, money(line.price)].forEach((text) => {
                const part = document.createElement('span');
                part.textContent = text;
                item.append(part);
            });
            return item;
        }));
        estimator.querySelectorAll('[data-plus]').forEach((element) => { element.textContent = `+${money(Number(element.dataset.plus))}`; });
        estimator.querySelectorAll('[data-each]').forEach((element) => {
            element.textContent = `${money(Number(element.dataset.each))} / ${language === 'el' ? 'τεμ.' : 'each'}`;
        });
    }

    estimator.addEventListener('input', showEstimate);
    estimator.addEventListener('submit', (event) => event.preventDefault());
    document.addEventListener('site:language', showEstimate);
    document.getElementById('estimateSend').addEventListener('click', () => {
        const { lines, total } = readEstimate();
        const text = words[language];
        const extras = lines.slice(1).map((line) => line.label).join(', ');
        const message = [`${text.about}: ${lines[0].label}`, extras && `${text.extras}: ${extras}`, `${text.cost}: ${range(total)}`]
            .filter(Boolean).join('\n');
        try {
            sessionStorage.setItem(ESTIMATE_KEY, `${message}\n\n`);
        } catch {
            // Χωρίς αποθήκευση η φόρμα ανοίγει απλώς κενή.
        }
    });
    showEstimate();
}

// Παράθυρα με λεπτομέρειες: κλείνουν με το κουμπί, με Escape ή με κλικ έξω από αυτά
document.querySelectorAll('[data-dialog]').forEach((button) => {
    const dialog = document.getElementById(button.dataset.dialog);
    button.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', (event) => {
        const box = dialog.getBoundingClientRect();
        const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
        if (event.target === dialog && outside) dialog.close();
    });
});

// Φόρμα επικοινωνίας (EmailJS)
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    const SERVICE = 'service_2lvctc2';
    const TEMPLATE_TO_ME = 'template_kyy1gmf';
    const TEMPLATE_CONFIRMATION = 'template_fwpuj02';
    const MY_EMAIL = 'dimitriosnakos.g@gmail.com';

    const messages = {
        name: { el: 'Συμπληρώστε το όνομά σας.', en: 'Please enter your name.' },
        email: { el: 'Συμπληρώστε μια έγκυρη διεύθυνση email, π.χ. onoma@example.com.', en: 'Please enter a valid email address, e.g. name@example.com.' },
        message: { el: 'Συμπληρώστε το μήνυμά σας.', en: 'Please enter your message.' },
        terms: { el: 'Για την αποστολή απαιτείται η συγκατάθεσή σας.', en: 'Your consent is required to send the message.' },
        sending: { el: 'Αποστολή...', en: 'Sending...' },
        sent: { el: 'Το μήνυμά σας στάλθηκε με επιτυχία. Θα λάβετε απάντηση στο email σας το συντομότερο δυνατό.', en: 'Your message has been sent. You will receive a reply by email as soon as possible.' },
        failed: {
            el: `Το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μου στο ${MY_EMAIL}.`,
            en: `Your message was not sent. Please try again or contact me at ${MY_EMAIL}.`,
        },
    };

    const status = document.getElementById('formStatus');
    const submitButton = contactForm.querySelector('button[type="submit"]');

    // Η επιλογή από τη σελίδα υπηρεσιών μπαίνει έτοιμη στο μήνυμα
    try {
        const estimate = sessionStorage.getItem('portfolio-estimate');
        if (estimate && !contactForm.elements.message.value) contactForm.elements.message.value = estimate;
        sessionStorage.removeItem('portfolio-estimate');
    } catch {
        // Χωρίς πρόσβαση στην αποθήκευση ο επισκέπτης γράφει μόνος του το μήνυμα.
    }

    const checks = {
        name: (field) => field.value.trim() !== '',
        email: (field) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()),
        message: (field) => field.value.trim() !== '',
        terms: (field) => field.checked,
    };

    function checkField(name) {
        const field = contactForm.elements[name];
        const valid = checks[name](field);
        const error = document.getElementById(`${name}Error`);
        field.setAttribute('aria-invalid', String(!valid));
        error.textContent = valid ? '' : messages[name][language];
        error.hidden = valid;
        return valid;
    }

    function showStatus(key) {
        status.textContent = messages[key][language];
        status.classList.toggle('failed', key === 'failed');
        status.hidden = false;
    }

    Object.keys(checks).forEach((name) => {
        contactForm.elements[name].addEventListener('input', (event) => {
            if (event.target.getAttribute('aria-invalid') === 'true') checkField(name);
        });
    });

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        status.hidden = true;

        const invalid = Object.keys(checks).filter((name) => !checkField(name));
        if (invalid.length) {
            contactForm.elements[invalid[0]].focus();
            return;
        }

        const name = contactForm.elements.name.value.trim();
        const email = contactForm.elements.email.value.trim();
        const message = contactForm.elements.message.value.trim();
        const buttonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = messages.sending[language];

        try {
            emailjs.init('985ZOcFh4joiTwC7r');
            await emailjs.send(SERVICE, TEMPLATE_TO_ME, {
                to_email: MY_EMAIL, email, name, message, from_name: name, from_email: email,
            });
            contactForm.reset();
            showStatus('sent');
            // Η επιβεβαίωση προς τον αποστολέα είναι έξτρα: αν αποτύχει, το μήνυμα έχει ήδη φτάσει.
            emailjs.send(SERVICE, TEMPLATE_CONFIRMATION, {
                to_email: email, to_name: name, name, message, original_message: message,
                from_name: 'Δημήτρης Νάκος', from_email: MY_EMAIL,
            }).catch((error) => console.warn('Confirmation email failed', error));
        } catch (error) {
            console.error('Contact form failed', error);
            showStatus('failed');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = buttonText;
        }
    });
}
