/**
 * Adds more realistic Pondicherry listings across every category plus more Local Pros.
 * Additive and safe to rerun: skips anything already created, never deletes or edits existing data.
 *
 *   npx tsx scripts/seed-more.ts
 */
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { TRADES, PROS_CATEGORY } from "../src/lib/trades";

config({ path: ".env.local" });
config();

const slugify = (input: string) => input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const titleCase = (slug: string) => slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");

const AREAS: Record<string, [number, number]> = {
  Lawspet: [11.9667, 79.8], Muthialpet: [11.934, 79.833], Reddiarpalayam: [11.956, 79.819], Ariyankuppam: [11.9, 79.82], Villianur: [11.91, 79.75], Mudaliarpet: [11.915, 79.81], Kalapet: [12.01, 79.85], "White Town": [11.934, 79.836],
};

// Sellers for the sample ads. The phone numbers are fictitious placeholders and the emails never receive mail.
const SELLERS = [
  { name: "Arul Kumar", slug: "arul.kumar" }, { name: "Meena Devi", slug: "meena.devi" }, { name: "Joseph Raj", slug: "joseph.raj" },
  { name: "Fathima Begum", slug: "fathima.begum" }, { name: "Suresh Babu", slug: "suresh.babu" }, { name: "Revathi Nair", slug: "revathi.nair" },
];

// [category, sub, title, description, price, priceType, area, photo]
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;
const ADS: [string, string, string, string, number, string, string, string][] = [
  ["vehicles","motorcycles","Royal Enfield Classic 350, 2021, single owner","Well maintained, 18,400 km, regular service at the authorised centre, all papers clear. Genuine reason for sale. Test ride on request.",155000,"negotiable","Lawspet","1558981806-ec527fa84c39"],
  ["vehicles","cars","Maruti Swift VXi 2019 petrol, first owner","42,000 km driven, new tyres, insurance valid till next year. Family car, no accident history. Registration PY.",435000,"negotiable","Reddiarpalayam","1494976388531-d1058494cdd8"],
  ["vehicles","cars","Hyundai i20 Sportz 2018, well kept","Petrol, 51,000 km, touch screen, rear camera. Second owner, service records available.",395000,"negotiable","Muthialpet","1542362567-b07e54358753"],
  ["vehicles","cars","Honda City 2016 diesel, top model","Sunroof, leather seats, 88,000 km. Maintained by authorised service centre, good mileage.",520000,"negotiable","Mudaliarpet","1544636331-e26879cd4d9b"],
  ["vehicles","motorcycles","Honda Activa 6G 2022, 9,000 km","Almost new scooter with all accessories, helmet included. Single owner, bills available.",72000,"fixed","Villianur","1568772585407-9361f9bf3a87"],
  ["vehicles","motorcycles","TVS Apache RTR 160 4V, 2020","Black edition, new battery and chain set, 24,000 km. Smooth engine, ready to ride.",85000,"negotiable","Ariyankuppam","1558981806-ec527fa84c39"],
  ["for-rent","apartments","2 BHK flat for rent near Rock Beach","Furnished-ready 2 BHK on the first floor, 24-hour water, two-wheeler parking, 10 minutes walk to the beach. Suitable for small family.",16000,"fixed","White Town","1502672260266-1c1ef2d93688"],
  ["for-rent","houses","Independent 3 BHK house for rent, Lawspet","Ground floor house with garden space and car parking, bore water and corporation water. Preferred: family.",22000,"negotiable","Lawspet","1568605114967-8130f3a36994"],
  ["for-rent","rooms","Furnished room for working professionals","Attached bathroom, AC, WiFi and housekeeping included. Close to the bus stand. Monthly rent includes electricity.",7500,"fixed","Muthialpet","1493809842364-78817add7ffb"],
  ["for-rent","pg-hostels","Paying guest for women, meals included","Safe locality, CCTV, three meals a day, laundry on request. Twin sharing and single rooms available.",6500,"fixed","Reddiarpalayam","1522708323590-d24dbb6b0267"],
  ["for-rent","commercial","Shop space for rent on main road","350 sq ft ground floor shop, shutter, three phase power, good footfall. Suitable for retail or clinic.",18000,"negotiable","Mudaliarpet","1556761175-5973dc0f32e7"],
  ["real-estate","houses","3 BHK independent house for sale, 1800 sq ft","Corner plot, Vastu friendly, car parking and a small garden. Near school and market, clear title, ready for registration.",8200000,"negotiable","Villianur","1560448204-e02f11c3d0e2"],
  ["real-estate","land","DTCP approved plot, 1200 sq ft, 30 ft road","Residential plot in a developing layout, EB and water connection nearby, clear documents. Loan available.",1650000,"negotiable","Ariyankuppam","1568605114967-8130f3a36994"],
  ["real-estate","condos","2 BHK apartment for sale, ready to move","Third floor with lift, covered parking, 950 sq ft, 5 minutes from the highway. Owner direct, no brokerage.",4500000,"negotiable","Lawspet","1502672260266-1c1ef2d93688"],
  ["real-estate","commercial","Commercial building for sale, ECR side","Three floors, 2400 sq ft total, suitable for guest house or office. Good road frontage.",18500000,"negotiable","Kalapet","1556761175-5973dc0f32e7"],
  ["pets","dogs","Labrador puppies, vaccinated, 2 months","Healthy and playful, first vaccination done, deworming done. Both parents can be seen. Black and golden colours.",12000,"negotiable","Muthialpet","1517849845537-4d257902454a"],
  ["pets","dogs","Indian Spitz puppies, KCI registered","Pure white, home bred, very active. Vaccination card given with the puppy.",9000,"fixed","Reddiarpalayam","1583511655857-d19b40a7a54e"],
  ["pets","cats","Persian kitten, 3 months, litter trained","Doll face, vaccinated, eating dry food. Comes with a small starter pack.",8500,"negotiable","Lawspet","1514888286974-6c03e2ca1dba"],
  ["pets","dogs","German Shepherd female, 1 year","Friendly with children, basic training done, all vaccines up to date. Rehoming because of a move.",15000,"negotiable","Villianur","1537151625747-768eb6cf92b2"],
  ["pets","pet-supplies","Dog cage, bowls and leash set","Large foldable cage with tray, two steel bowls, leash and collar. Used for 6 months, good condition.",2800,"negotiable","Mudaliarpet","1425082661705-1834bfd09dca"],
  ["items-for-sale","bicycles","Hero Sprint 21 gear cycle, like new","Used only for 3 months, aluminium frame, front suspension. Bill and warranty card available.",6500,"negotiable","White Town","1485965120184-e220f721d03e"],
  ["items-for-sale","books-magazines","Class 11 and 12 science textbooks set","Complete Samacheer Kalvi set with guides, clean pages. Free delivery within the town.",1800,"fixed","Muthialpet","1495446815901-a7297e633e8d"],
  ["items-for-sale","appliances","LG 7 kg front load washing machine","Three years old, working perfectly, regular service. Reason for sale: moved to a new house.",14500,"negotiable","Reddiarpalayam","1581578731548-c64695cc6952"],
  ["items-for-sale","clothing","Wedding silk saree collection, set of 4","Kanchipuram silk, worn once, dry cleaned. Colours: maroon, green, blue and gold. Price for all four.",18000,"negotiable","Lawspet","1445205170230-053b83016050"],
  ["items-for-sale","collectibles","Acoustic guitar with bag and picks","Yamaha F310, good tone, small scratch on the back. Perfect for learners.",7200,"negotiable","Mudaliarpet","1510915361894-db8b60106cb1"],
  ["services","home-services","Home tuition for classes 6 to 10, all subjects","Experienced teacher, English and Tamil medium, weekday evenings. First class free to check fit.",3000,"fixed","Muthialpet","1522071820081-009f0129c71c"],
  ["services","events","Wedding and event photography","Candid and traditional photography with album, drone shots available. Pondicherry and nearby towns.",25000,"negotiable","White Town","1516280440614-37939bbacd81"],
  ["services","cleaning-services","Deep cleaning for homes and offices","Trained staff with machines for bathrooms, kitchens and floors. Transparent price per square foot.",2500,"negotiable","Lawspet","1581578731548-c64695cc6952"],
  ["services","lessons","Spoken English and interview coaching","Small batches of 6 students, weekend and evening slots, online option also available.",2500,"fixed","Reddiarpalayam","1486312338219-ce68d2c6f44d"],
  ["services","computer-it-services","Laptop and desktop repair at your doorstep","Screen, battery, SSD upgrade, virus removal and data recovery. Diagnosis free, pay only if we fix it.",500,"negotiable","Mudaliarpet","1496181133206-80ce9b88a853"],
  ["community","events","Free yoga session on the beach, every Sunday","Open to all ages, bring a mat. Led by a certified instructor, 6 to 7 am near Gandhi statue.",0,"free","White Town","1544367567-0f2fcb009e0b"],
  ["community","classes","Weekend art classes for children","Drawing, painting and craft for ages 6 to 14, materials included. Small batches, Saturday and Sunday mornings.",1200,"fixed","Lawspet","1511578314322-379afb476865"],
  ["community","garage-sales","Moving sale: furniture and kitchen items","Everything must go this weekend, fair prices. Sofa, dining table, cooker, mixer and more.",0,"contact","Reddiarpalayam","1586023492125-27b2c045efd7"],
  ["community","volunteers","Volunteers needed for beach clean-up drive","Join our monthly clean-up, gloves and bags provided. Meet at 6:30 am, finish by 9 am.",0,"free","Kalapet","1492684223066-81342ee5ff30"],
  ["community","groups","Pondicherry weekend cycling group","Easy 20 to 30 km rides on Saturday mornings, all levels welcome, helmets compulsory.",0,"free","White Town","1485965120184-e220f721d03e"],
  ["jobs","full-time","Sales executive for furniture showroom","Own two-wheeler preferred, salary plus incentives, experience 1 to 3 years. Showroom on the main road.",22000,"fixed","Muthialpet","1522071820081-009f0129c71c"],
  ["jobs","part-time","Part-time shop assistant, evening shift","4 pm to 9 pm, supermarket billing and shelf work, students can apply.",8000,"fixed","Lawspet","1556761175-5973dc0f32e7"],
  ["jobs","it-jobs","Junior web developer, React and Node","One year experience, work from the Pondicherry office, health insurance included.",30000,"negotiable","Mudaliarpet","1486312338219-ce68d2c6f44d"],
  ["jobs","construction-work","Site supervisor for residential projects","Diploma in civil, 3 years experience, local travel allowance provided.",28000,"fixed","Villianur","1504148455328-c376907d081c"],
  ["jobs","educational-jobs","Primary school teacher, English medium","B.Ed required, school near Reddiarpalayam, immediate joining, Tamil and English.",18000,"fixed","Reddiarpalayam","1522071820081-009f0129c71c"],
  ["electronics","mobiles","Samsung Galaxy M34 5G, 6 months old","8 GB RAM, 128 GB, with box, charger and bill. Screen guard and cover included.",14500,"negotiable","White Town","1511707171634-5f897ff02aa9"],
  ["electronics","laptops","Dell Inspiron 15, i5, 8 GB, 512 GB SSD","Two years old, battery gives 4 hours, perfect for students and office work. Bag included.",28500,"negotiable","Muthialpet","1496181133206-80ce9b88a853"],
  ["electronics","tv-audio","Sony 43 inch 4K smart TV","Android TV, wall mount included, bought last year, bill and warranty available.",26000,"negotiable","Lawspet","1593359677879-a4bb92f829d1"],
  ["electronics","audio","Sony wireless headphones with noise cancelling","Used for a few months, fully working, original case and cable included.",9500,"negotiable","Reddiarpalayam","1505740420928-5e560c06d30e"],
  ["electronics","cameras","Canon DSLR with 18-55 mm lens","Great starter camera, 12,000 shutter count, two batteries and a bag.",24000,"negotiable","Mudaliarpet","1526170375885-4d8ecf77b99f"],
  ["furniture","sofas","3+1+1 fabric sofa set, very good condition","Solid wood frame, washable covers, two years old. Pick up from the house.",14000,"negotiable","Lawspet","1555041469-a586c61ea9bc"],
  ["furniture","beds","Queen size teak wood cot with mattress","Hand made, strong and polished, mattress is 1 year old. Dismantling help available.",16500,"negotiable","Muthialpet","1505693416388-ac5ce068fe85"],
  ["furniture","dining","6 seater dining table with chairs","Rosewood finish, glass top, chairs with cushions. Excellent condition.",12000,"negotiable","Reddiarpalayam","1524758631624-e2822e304c36"],
  ["furniture","office","Study table and ergonomic chair","Ideal for work from home, with drawers and a monitor shelf. Almost new.",5500,"fixed","Mudaliarpet","1538688525198-9b88f6f53126"],
  ["furniture","storage","Godrej steel almirah, 3 door","Locker inside, good condition, delivery possible in a small vehicle.",7500,"negotiable","Villianur","1586023492125-27b2c045efd7"],
  ["health-wellness","gyms","Fitness studio monthly membership","Strength and cardio floor, trainer support, separate timings for women. First week trial free.",1500,"fixed","Lawspet","1571019613454-1cb2f99b2d8b"],
  ["health-wellness","yoga","Morning and evening yoga classes","Certified teacher, group batches and one-to-one, focus on back pain and stress relief.",1200,"fixed","White Town","1544367567-0f2fcb009e0b"],
  ["health-wellness","clinics","Physiotherapy at home","Qualified physiotherapist, sports injuries, knee and back pain, elderly care. Booking required.",600,"fixed","Muthialpet","1576091160399-112ba8d25d1d"],
  ["health-wellness","spa","Ayurvedic massage and wellness centre","Traditional therapies by trained therapists, separate rooms, hygienic and quiet.",1800,"fixed","Kalapet","1540555700478-4be289fbecef"],
  ["health-wellness","meditation","Meditation and breathing workshop","Weekend workshop for beginners, mats provided, limited seats. Held near Auroville road.",800,"fixed","Kalapet","1506126613408-eca07ce68773"],
];

const PROS: { trade: string; name: string; person: string; area: string; years: number; avail: string; charges: string; price: number; about: string; photo: string; skills: string; languages: string }[] = [
  { trade: "plumber", name: "Gopal Plumbing Service", person: "Gopal", area: "Reddiarpalayam", years: 10, avail: "Same day", charges: "Per visit", price: 300, about: "Tap, flush and pipe leak repair, water heater fitting, overhead tank cleaning.", photo: "https://randomuser.me/api/portraits/men/22.jpg", skills: "Pipe leaks, Water heater, Tank cleaning, Flush repair", languages: "Tamil, English" },
  { trade: "plumber", name: "Sakthi Water Works", person: "Sakthivel", area: "Villianur", years: 16, avail: "Weekdays only", charges: "Quote after inspection", price: 0, about: "Borewell motor, sump and tank plumbing for new houses and apartments.", photo: "https://randomuser.me/api/portraits/men/36.jpg", skills: "Borewell motors, Sump lines, New house plumbing", languages: "Tamil" },
  { trade: "electrician", name: "Bright Home Electricals", person: "Vignesh", area: "Lawspet", years: 8, avail: "Available now", charges: "Per visit", price: 300, about: "Fan, light and geyser fitting, switchboard changes, inverter and UPS wiring.", photo: "https://randomuser.me/api/portraits/men/41.jpg", skills: "Fan fitting, Geyser wiring, Switchboards, UPS wiring", languages: "Tamil, English" },
  { trade: "electrician", name: "Safe Wire Services", person: "Abdul", area: "Muthialpet", years: 12, avail: "Same day", charges: "Per visit", price: 400, about: "Fault finding, earthing, CCTV and doorbell wiring for homes and shops.", photo: "https://randomuser.me/api/portraits/men/47.jpg", skills: "Fault finding, Earthing, CCTV wiring, Shop lighting", languages: "Tamil, Urdu" },
  { trade: "carpenter", name: "Rajan Furniture Works", person: "Rajan", area: "Mudaliarpet", years: 20, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Custom cots, cupboards and TV units made at your site, with repair and polishing.", photo: "https://randomuser.me/api/portraits/men/58.jpg", skills: "Custom furniture, TV units, Cupboards, Polishing", languages: "Tamil" },
  { trade: "carpenter", name: "Modern Interiors Carpentry", person: "Dinesh", area: "Kalapet", years: 9, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Modular kitchen and wardrobe installation, false ceiling and door fitting.", photo: "https://randomuser.me/api/portraits/men/63.jpg", skills: "Modular kitchen, Wardrobes, False ceiling, Door fitting", languages: "Tamil, English" },
  { trade: "painter", name: "Colour Craft Painters", person: "Mani", area: "Lawspet", years: 14, avail: "Weekdays only", charges: "Per day", price: 900, about: "Neat interior and exterior painting with putty, primer and finishing. Free colour advice.", photo: "https://randomuser.me/api/portraits/men/69.jpg", skills: "Interior, Exterior, Putty and primer, Colour advice", languages: "Tamil, Telugu" },
  { trade: "ac-appliance-repair", name: "Chill Point AC Service", person: "Irfan", area: "Reddiarpalayam", years: 7, avail: "Same day", charges: "Per visit", price: 500, about: "Split and window AC service, gas refill, installation, plus washing machine repair.", photo: "https://randomuser.me/api/portraits/men/73.jpg", skills: "AC service, Gas refill, AC installation, Washing machine", languages: "Tamil, Urdu, English" },
  { trade: "mechanic", name: "Ganesh Auto Care", person: "Ganesh", area: "Muthialpet", years: 15, avail: "Available now", charges: "Per visit", price: 300, about: "Bike and scooter servicing, puncture, clutch and brake work, pickup on request.", photo: "https://randomuser.me/api/portraits/men/77.jpg", skills: "Bike service, Brakes, Clutch, Puncture", languages: "Tamil" },
  { trade: "welder", name: "Anand Welding Works", person: "Anand", area: "Villianur", years: 13, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Gates, grills, shed and staircase railings in mild steel and stainless steel.", photo: "https://randomuser.me/api/portraits/men/83.jpg", skills: "Gates, Grills, Sheds, Railings", languages: "Tamil" },
  { trade: "gardener", name: "Green Leaf Gardening", person: "Selvi", area: "White Town", years: 8, avail: "Weekends only", charges: "Per day", price: 700, about: "Garden maintenance, pruning, lawn care and terrace garden setup.", photo: "https://randomuser.me/api/portraits/women/52.jpg", skills: "Pruning, Lawn care, Terrace garden, Plant advice", languages: "Tamil, English" },
  { trade: "cook-catering", name: "Annapoorani Catering", person: "Annapoorani", area: "Mudaliarpet", years: 18, avail: "By appointment", charges: "Quote after inspection", price: 0, about: "Traditional wedding and festival meals, banana leaf service for 50 to 500 guests.", photo: "https://randomuser.me/api/portraits/women/60.jpg", skills: "Wedding meals, Festival catering, Banana leaf service", languages: "Tamil" },
  { trade: "home-cleaner", name: "FreshNest Cleaning", person: "Deepa", area: "Lawspet", years: 6, avail: "Same day", charges: "Per visit", price: 800, about: "Move-in and move-out cleaning, kitchen degreasing and water tank cleaning.", photo: "https://randomuser.me/api/portraits/women/33.jpg", skills: "Move-in cleaning, Kitchen degreasing, Tank cleaning", languages: "Tamil, English" },
  { trade: "driver", name: "Safe Journey Drivers", person: "Prakash", area: "Ariyankuppam", years: 11, avail: "Available now", charges: "Per day", price: 1000, about: "Local, airport and outstation driving, familiar with Chennai and Bengaluru routes.", photo: "https://randomuser.me/api/portraits/men/29.jpg", skills: "Local driving, Airport drop, Outstation", languages: "Tamil, English, Telugu" },
  { trade: "mason", name: "Velu Masonry Works", person: "Velu", area: "Kalapet", years: 22, avail: "By appointment", charges: "Per day", price: 1200, about: "House repairs, plastering, flooring and compound walls with a small crew.", photo: "https://randomuser.me/api/portraits/men/90.jpg", skills: "Plastering, Flooring, Compound walls, Repairs", languages: "Tamil" },
];

async function main() {
  const { dbConnect } = await import("../src/lib/db");
  const { Category, SubCategory, Location, Counter } = await import("../src/models/Catalog");
  const { Ad } = await import("../src/models/Ad");
  const { User } = await import("../src/models/User");
  await dbConnect();

  const location = (await Location.findOne({ slug: "pondy", isActive: true })) || (await Location.findOne({ isActive: true }));
  if (!location) { console.log("No location found"); process.exit(0); }
  const passwordHash = await bcrypt.hash("Demo1234!", 10);

  const sellers = [];
  for (const [index, seller] of SELLERS.entries()) {
    const email = `${seller.slug}.seed@adwall.local`;
    const user = (await User.findOne({ email })) || (await User.create({ name: seller.name, email, phone: `+91987652${String(index).padStart(4, "0")}`, passwordHash, role: "customer", status: "active", emailVerified: true }));
    sellers.push(user);
  }

  const cats = new Map<string, any>();
  async function category(slug: string) {
    if (!cats.has(slug)) cats.set(slug, await Category.findOne({ slug }));
    return cats.get(slug);
  }
  async function sub(categoryDoc: any, slug: string) {
    return (await SubCategory.findOne({ category: categoryDoc._id, slug })) || (await SubCategory.create({ category: categoryDoc._id, slug, name: titleCase(slug), order: 50, isActive: true, fields: [] }));
  }
  async function insert(data: any) {
    const counter = await Counter.findOneAndUpdate({ key: "ad" }, { $inc: { seq: 1 } }, { new: true, upsert: true, setDefaultsOnInsert: true });
    const [lat, lng] = AREAS[data.area] || [11.9416, 79.8083];
    await Ad.create({
      ...data,
      slug: `${slugify(data.title).slice(0, 60)}-${counter.seq}`,
      location: location!._id, city: location!.city, zip: location!.zip || "",
      lat: lat + (Math.random() - 0.5) * 0.004, lng: lng + (Math.random() - 0.5) * 0.004,
      status: "live", durationDays: 180, expiresAt: new Date(Date.now() + 180 * 86400000),
      views: 15 + Math.floor(Math.random() * 180), isPrivateSeller: true, showPhone: true, adNumber: counter.seq,
    });
  }

  let created = 0;
  for (const [index, [catSlug, subSlug, title, description, price, priceType, area, photo]] of ADS.entries()) {
    const cat = await category(catSlug);
    if (!cat) { console.log(`Missing category ${catSlug}, skipped`); continue; }
    const owner = sellers[index % sellers.length];
    if (await Ad.exists({ user: owner._id, title })) continue;
    const subDoc = await sub(cat, subSlug);
    await insert({ user: owner._id, category: cat._id, subCategory: subDoc._id, title, description, price, priceType, area, attributes: {}, images: [{ url: U(photo), publicId: "" }], contactName: owner.name, contactEmail: owner.email, contactPhone: owner.phone });
    created += 1;
  }
  console.log(`Ads created: ${created}`);

  const prosCategory = await category(PROS_CATEGORY);
  let pros = 0;
  for (const [index, pro] of PROS.entries()) {
    const email = `${slugify(pro.person)}.pro@adwall.local`;
    const phone = `+9198765300${String(index).padStart(2, "0")}`;
    const user = (await User.findOne({ email })) || (await User.create({ name: pro.person, email, phone, passwordHash, role: "customer", status: "active", emailVerified: true }));
    const trade = TRADES.find((item) => item.slug === pro.trade)!;
    const title = `${trade.name} in ${pro.area}: ${pro.name}`;
    if (await Ad.exists({ user: user._id, title })) continue;
    const subDoc = await SubCategory.findOne({ category: prosCategory._id, slug: pro.trade });
    if (!subDoc) continue;
    await insert({ user: user._id, category: prosCategory._id, subCategory: subDoc._id, title, description: pro.about, price: pro.price, priceType: pro.price ? "fixed" : "contact", area: pro.area, attributes: { experience: pro.years, service_area: `${pro.area} and nearby areas`, availability: pro.avail, charges: pro.charges, skills: pro.skills, languages: pro.languages }, images: [{ url: pro.photo, publicId: "" }], contactName: pro.person, contactEmail: email, contactPhone: phone });
    pros += 1;
  }
  console.log(`Pros created: ${pros}`);

  const total = await Ad.countDocuments({ status: "live" });
  console.log(`Live ads now: ${total}`);
  process.exit(0);
}
main().catch((error) => { console.error(error); process.exit(1); });
