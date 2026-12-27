import { withUser } from "@/lib/middleware";
import { checkWebsite } from "@/lib/checkWebsite";
import { prisma } from "@/lib/prisma";

// POST /api/monitors: check a website and save the result
export default withUser("POST", async (req, res, user) => {
  // 1. clean the address
  let address = String(req.body.url).trim();
  // "google.com" becomes "https://google.com"
  if (!address.includes("://")) address = "https://" + address;
  const isWebAddress = address.startsWith("http://") || address.startsWith("https://");
  const hasDot = address.includes(".") || address.includes("//localhost"); // a real name has a dot
 
  // like ab cd.e is invalid address
  if (!isWebAddress || !hasDot || !URL.canParse(address))
    return res.status(400).json({ error: "That is not a valid web address" });
  
  // const myUrl = new URL("https://example.com");

  // href :: full address, [https://example.com]
  // host :: name and port, [example.com:8080]
  // pathname :: part after name, ["/products/shoes"	Domain/port ke baad ka rasta (path)]

  const { href, host, pathname } = new URL(address);

  // 2. open the website
  const facts = await checkWebsite(href);
  if (typeof facts === "string") return res.status(400).json({ error: facts });

  // 3. find the website of this user, or create it
  const name = pathname === "/" ? host : host + pathname;
  let monitor = await prisma.monitor.findFirst({ where: { url: href, userId: user.id } });
  if (!monitor) monitor = await prisma.monitor.create({ data: { name, url: href, userId: user.id } });

  // 4. save this check
  const check = await prisma.check.create({ data: { ...facts, monitorId: monitor.id } });
  res.status(201).json({ check });
});
