import { toAbsoluteUrl } from "./helpers.mjs";

export function buildBaseEntities(site, resolver) {
  const host = site.canonicalHost.replace(/\/+$/, "");
  const logoAbs = toAbsoluteUrl(
    host,
    resolver.resolvePath("assets/brand/nmc-innovation-mark-512.png", site.assets.logo.fallback)
  );
  const orgId = `${host}/#organization`;
  const websiteId = `${host}/#website`;
  const logoId = `${host}/#logo`;

  const organization = {
    "@type": ["Organization", "ResearchOrganization"],
    "@id": orgId,
    name: site.siteName,
    alternateName: "Innovation Center at Northern Medical Center",
    url: `${host}/`,
    description: site.brandDescription,
    logo: {
      "@type": "ImageObject",
      "@id": logoId,
      url: logoAbs,
      contentUrl: logoAbs,
      width: 512,
      height: 512,
      caption: `${site.siteName} emblem`,
    },
    image: { "@id": logoId },
    parentOrganization: {
      "@type": "MedicalOrganization",
      "@id": `${site.institution.nmcUrl}#organization`,
      name: site.institution.nmcName,
      url: site.institution.nmcUrl,
    },
    knowsAbout: site.knowsAbout,
    sameAs: [site.institution.githubUrl],
  };

  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    url: `${host}/`,
    name: site.siteName,
    description: site.brandDescription,
    inLanguage: "en-US",
    publisher: { "@id": orgId },
  };

  return { host, orgId, websiteId, logoId, organization, website };
}

export function buildBreadcrumbs(host, trail) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(host, crumb.path),
    })),
  };
}

export function buildPeopleEntities(host, orgId) {
  const ianImg = toAbsoluteUrl(host, "/assets/people/ian-liu.jpg");
  const yangImg = toAbsoluteUrl(host, "/assets/people/jingduan-yang.jpg");
  const wuImg = toAbsoluteUrl(host, "/assets/people/shawn-wu.jpg");

  return [
    {
      "@type": "Person",
      "@id": `${host}/#ian-liu`,
      name: "Ian Liu",
      honorificSuffix: "MS",
      url: `${host}/people/#ian-liu`,
      image: ianImg,
      jobTitle: "Lead contributor",
      description:
        "Biomedical data science researcher working across biostatistics, medical imaging, explainable AI, spatial data, and reproducible research.",
      affiliation: { "@id": orgId },
      sameAs: [
        "https://ianyliu.github.io/",
        "https://www.linkedin.com/in/iantheliu/",
        "https://scholar.google.com/citations?hl=en&tzom=240&user=FOOA3twAAAAJ&inst=7213243471243491304",
      ],
    },
    {
      "@type": "Person",
      "@id": `${host}/#jingduan-yang`,
      name: "Jingduan Yang",
      honorificSuffix: "MD",
      url: `${host}/people/#jingduan-yang`,
      image: yangImg,
      jobTitle: "Clinical mentor",
      description:
        "Psychiatrist and integrative medicine physician working across mental health, conventional care, Chinese medicine, and whole-person approaches.",
      affiliation: { "@id": orgId },
      sameAs: [
        "https://www.northernmedical.org/jingduan-yang-m-d/",
        "https://yanginstitute.com/jingduan-yang-md/",
      ],
    },
    {
      "@type": "Person",
      "@id": `${host}/#shawn-wu`,
      name: "Shawn Wu",
      honorificSuffix: "MBBS, PhD",
      url: `${host}/people/#shawn-wu`,
      image: wuImg,
      jobTitle: "Research mentor",
      description:
        "Medical imaging researcher with prior work spanning CT, PET, MRI, oncology, brain connectivity, and neuroinflammation.",
      affiliation: { "@id": orgId },
      sameAs: [
        "https://orcid.org/0000-0003-3432-9819",
        "https://www.researchgate.net/profile/Shawn-Wu-6",
      ],
    },
  ];
}

export function buildScholarlyEntities(host) {
  return [
    {
      "@type": "ScholarlyArticle",
      "@id": "https://doi.org/10.1117/12.3087886",
      url: "https://doi.org/10.1117/12.3087886",
      headline:
        "Explainable harmonized cortical graph neural networks for risk prediction of Alzheimer's disease",
      datePublished: "2026-04-02",
      author: [
        { "@id": `${host}/#ian-liu` },
        { "@type": "Person", name: "Da Ma" },
      ],
      publisher: { "@type": "Organization", name: "SPIE" },
      isPartOf: {
        "@type": "PublicationVolume",
        name: "Medical Imaging 2026: Computer-Aided Diagnosis",
        volumeNumber: "13926",
      },
      identifier: "https://doi.org/10.1117/12.3087886",
      sameAs:
        "https://www.spiedigitallibrary.org/conference-proceedings-of-spie/13926/1392603/Explainable-harmonized-cortical-graph-neural-networks-for-risk-prediction-of/10.1117/12.3087886.full",
    },
    {
      "@type": "ScholarlyArticle",
      "@id": "https://doi.org/10.1007/s11011-014-9504-9",
      url: "https://doi.org/10.1007/s11011-014-9504-9",
      headline:
        "Resting-state functional magnetic resonance imaging in hepatic encephalopathy: current status and perspectives",
      datePublished: "2014",
      author: [
        { "@type": "Person", name: "Long Jiang Zhang" },
        { "@id": `${host}/#shawn-wu` },
        { "@type": "Person", name: "Jiaqian Ren" },
        { "@type": "Person", name: "Guang Ming Lu" },
      ],
      publisher: { "@type": "Organization", name: "Springer" },
      isPartOf: { "@type": "Periodical", name: "Metabolic Brain Disease" },
      identifier: "https://doi.org/10.1007/s11011-014-9504-9",
    },
    {
      "@type": "ScholarlyArticle",
      "@id": "https://doi.org/10.1102/1470-7330.2013.0009",
      url: "https://doi.org/10.1102/1470-7330.2013.0009",
      headline: "Dual-energy CT imaging of thoracic malignancies",
      datePublished: "2013",
      author: [
        { "@type": "Person", name: "Long Jiang Zhang" },
        { "@type": "Person", name: "Gui Fen Yang" },
        { "@id": `${host}/#shawn-wu` },
        { "@type": "Person", name: "Jian Xu" },
        { "@type": "Person", name: "Guang Ming Lu" },
        { "@type": "Person", name: "U. Joseph Schoepf" },
      ],
      publisher: { "@type": "Organization", name: "BioMed Central" },
      isPartOf: { "@type": "Periodical", name: "Cancer Imaging" },
      identifier: "https://doi.org/10.1102/1470-7330.2013.0009",
    },
  ];
}

export function buildRouteJsonLd({ site, routePath, pageMeta, routeKind, resolver, extra = {} }) {
  const { host, orgId, websiteId, logoId, organization, website } = buildBaseEntities(site, resolver);
  const pageUrl = toAbsoluteUrl(host, routePath);
  const webPage = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: pageMeta.title,
    description: pageMeta.description,
    isPartOf: { "@id": websiteId },
    about: { "@id": orgId },
    dateModified: site.dateModified,
    inLanguage: "en-US",
  };

  if (routeKind === "home") {
    const people = buildPeopleEntities(host, orgId);
    const [spie] = buildScholarlyEntities(host);
    organization.member = people.map((p) => ({ "@id": p["@id"] }));
    webPage.primaryImageOfPage = { "@id": logoId };
    webPage.mentions = { "@id": spie["@id"] };
    return {
      "@context": "https://schema.org",
      "@graph": [organization, website, webPage, ...people, spie],
    };
  }

  if (routeKind === "404") {
    return {
      "@context": "https://schema.org",
      "@graph": [organization, website, webPage],
    };
  }

  const graph = [organization, website, webPage];
  if (extra.breadcrumbs) {
    graph.push(buildBreadcrumbs(host, extra.breadcrumbs));
  }

  if (routeKind === "research") {
    graph.push({
      "@type": "CollectionPage",
      "@id": `${pageUrl}#collection`,
      url: pageUrl,
      name: pageMeta.title,
      about: { "@id": orgId },
    });
    graph.push({
      "@type": "ItemList",
      itemListElement: (extra.programs || []).map((prog, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: prog.title,
        url: toAbsoluteUrl(host, prog.href),
      })),
    });
  } else if (routeKind === "diagnostic-odyssey") {
    const [ianLiu] = buildPeopleEntities(host, orgId);
    graph.push(ianLiu, {
      "@type": "WebApplication",
      "@id": `${pageUrl}#application`,
      name: "Diagnostic Odyssey",
      url: "https://diagnostic-odyssey-psi.vercel.app/",
      applicationCategory: "HealthApplication",
      operatingSystem: "Any",
      description: pageMeta.description,
      contributor: [{ "@id": ianLiu["@id"] }],
      creator: { "@type": "Organization", name: site.institution.topxTeamName },
    });
  } else if (routeKind === "immunogenomics") {
    graph.push({
      "@type": "Dataset",
      "@id": `${pageUrl}#study`,
      name: "Comparative Immunogenomics (COVID-19 and Multiple Sclerosis)",
      description: pageMeta.description,
      url: "https://github.com/DataCenter-NMC/comparative-immunogenomics",
      creator: { "@id": orgId },
      isAccessibleForFree: true,
    });
  } else if (routeKind === "pet-enigma") {
    const [ianLiu] = buildPeopleEntities(host, orgId);
    graph.push(ianLiu, {
      "@type": "TechArticle",
      "@id": `${pageUrl}#techarticle`,
      headline: pageMeta.title,
      description: pageMeta.description,
      dateModified: site.dateModified,
      author: { "@id": ianLiu["@id"] },
      url: "https://github.com/DataCenter-NMC/example-ENIGMA-Vt-Use",
    });
  } else if (routeKind === "publications") {
    const people = buildPeopleEntities(host, orgId);
    const articles = buildScholarlyEntities(host);
    graph.push(...people, ...articles);
  } else if (routeKind === "news") {
    graph.push({
      "@type": "CollectionPage",
      "@id": `${pageUrl}#news`,
      url: pageUrl,
      name: pageMeta.title,
      publisher: { "@id": orgId },
    });
  } else if (routeKind === "news-topx") {
    const og = resolver.resolveOg(pageMeta.ogImage, site.assets.defaultOg);
    graph.push({
      "@type": "NewsArticle",
      "@id": `${pageUrl}#article`,
      headline: extra.headline || pageMeta.title,
      datePublished: extra.datePublished || "2026-11-09",
      dateModified: site.dateModified,
      description: pageMeta.description,
      image: [toAbsoluteUrl(host, og.src)],
      author: { "@id": orgId },
      publisher: { "@id": orgId },
      mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    });
  } else if (routeKind === "people") {
    graph.push(...buildPeopleEntities(host, orgId));
  } else if (routeKind === "collaborate") {
    graph.push({
      "@type": "ContactPage",
      "@id": `${pageUrl}#contact`,
      url: pageUrl,
      name: pageMeta.title,
      about: { "@id": orgId },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
