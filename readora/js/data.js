const CATS = ["Fiction", "Non-Fiction", "Mystery & Thriller", "Romance", "Science Fiction", "Business", "Academic", "Kids & Teens", "Comics & Manga"];
const COLORS = ["#182B49", "#6b3e2e", "#2f5d50", "#7a2e3a", "#3b3a6b", "#8a6d3b", "#244a5e", "#4a2f4f", "#355c2f"];
// [title, author, category, MRP, discount%, rating, publisher, pages, format-bias]
const RAW = [
    ["The Salt Orchard", "Meera Kulkarni", "Fiction", 499, 15, 4.6, "Lantern Press", 342], ["Letters from Coastal Rain", "Arun Vasudevan", "Fiction", 399, 10, 4.3, "Lantern Press", 288], ["A House of Quiet Clocks", "Isabel Moreau", "Fiction", 549, 20, 4.7, "Northlight Books", 410],
    ["Small Habits, Wide Horizons", "Dr. Nisha Rao", "Non-Fiction", 450, 25, 4.5, "Northlight Books", 256], ["The Slow Century", "Tomas Berg", "Non-Fiction", 620, 10, 4.4, "Atlas House", 398], ["Mapping the Monsoon", "Kavya Iyer", "Non-Fiction", 525, 12, 4.2, "Atlas House", 312],
    ["The Last Train to Kessel", "Rohan Malhotra", "Mystery & Thriller", 399, 30, 4.6, "Ink & Ember", 364], ["Dead Reckoning at Dusk", "Clara Whitfield", "Mystery & Thriller", 449, 18, 4.4, "Ink & Ember", 330], ["The Glass Alibi", "Samir Qureshi", "Mystery & Thriller", 379, 22, 4.1, "Lantern Press", 296],
    ["Monsoon Promises", "Anaya Desai", "Romance", 349, 20, 4.3, "Rosewater Books", 280], ["A Season in Lisbon", "Helena Costa", "Romance", 399, 15, 4.5, "Rosewater Books", 318], ["Letters Never Sent", "Priya Nambiar", "Romance", 329, 10, 4.0, "Rosewater Books", 264],
    ["Orbit of Echoes", "Dev Anand Rao", "Science Fiction", 599, 15, 4.7, "Nova Quill", 452], ["The Cartographers of Mars", "Lena Okafor", "Science Fiction", 549, 20, 4.5, "Nova Quill", 388], ["Quantum Garden", "Ishaan Mehta", "Science Fiction", 479, 25, 4.2, "Atlas House", 344],
    ["Think in Systems, Win in Markets", "Rajiv Sethi", "Business", 699, 20, 4.6, "Meridian Publishing", 320], ["The Founder's Ledger", "Ananya Bose", "Business", 599, 15, 4.4, "Meridian Publishing", 276], ["Money, Plainly Explained", "Karan Shah", "Business", 499, 30, 4.5, "Meridian Publishing", 240],
    ["Principles of Clean Code in Practice", "Neha Kapoor", "Academic", 899, 10, 4.8, "Scholar's Desk", 560], ["Introduction to Data Structures", "Prof. V. Raman", "Academic", 799, 15, 4.6, "Scholar's Desk", 620], ["Organic Chemistry Made Visual", "Dr. S. Pillai", "Academic", 950, 12, 4.3, "Scholar's Desk", 700],
    ["The Lantern Fox", "Tara Bennett", "Kids & Teens", 299, 15, 4.8, "Sprout Stories", 120], ["Maya and the Midnight Library", "Ria Sen", "Kids & Teens", 349, 20, 4.7, "Sprout Stories", 210], ["Atlas of Tiny Wonders", "Oliver Finch", "Kids & Teens", 399, 10, 4.5, "Sprout Stories", 96],
    ["Ronin of the Neon Rain, Vol. 1", "Kenji Arai", "Comics & Manga", 399, 10, 4.6, "Paper Tiger", 192], ["Skyward Academy, Vol. 3", "Mika Tanaka", "Comics & Manga", 379, 12, 4.4, "Paper Tiger", 184], ["Hollow Crown: Graphic Edition", "J. Mercer", "Comics & Manga", 549, 18, 4.2, "Paper Tiger", 220]];
const BLURB = "A beautifully told book that rewards patient readers. Sharp characters, a confident voice and ideas that linger long after the final page.";
const SEED = RAW.map((r, i) => ({
    id: "b" + (i + 1), img: "images/books/b" + (i + 1) + ".svg", title: r[0], author: r[1], cat: r[2], mrp: r[3], disc: r[4], rating: r[5], reviews: 40 + (i * 37) % 400, publisher: r[6], pages: r[7],
    isbn: "978" + String(9380000000 + i * 7919).slice(0, 10), date: `202${4 + i % 3}-0${1 + i % 9}-1${i % 9}`, lang: "English", stock: i % 11 === 0 ? 3 : 20 + i * 2,
    formats: r[7] < 150 ? ["Paperback", "Hardcover"] : ["Paperback", "Hardcover", "eBook"], color: COLORS[CATS.indexOf(r[2])],
    desc: BLURB, author_bio: r[1] + " writes about people, places and ideas, and lives between cities.", added: i, sales: (i * 53) % 100,
    preview: "Chapter One\n\nThe morning arrived the way it always did, quietly and without asking. She stood at the window long enough to learn the street by heart, and then she opened the door and walked into the story."
}));
const SEEDUSERS = [{ name: "Store Admin", email: "admin@readora.com", password: "admin123", role: "admin", joined: "2026-01-01" }];
const SEEDREVIEWS = [{ name: "Aditi S.", rating: 5, text: "Gorgeous packaging and quick delivery. READORA is now my go-to bookstore.", book: "b1" }, { name: "Rahul M.", rating: 5, text: "The curated collections helped me find three new favourites.", book: "b7" }, { name: "Sana K.", rating: 4, text: "Great student prices and genuine editions.", book: "b19" }];
