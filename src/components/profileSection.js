/**
 * Renders resume-backed About Me, Experience, Education, Skills, Languages & Contact sections
 * without inventing dates, percentages, or unstated credentials.
 */
export function renderProfileSections(profile) {
  const studioImgEl = document.getElementById('about-studio-img');
  const aboutStatementEl = document.getElementById('about-statement');
  const aboutBioEl = document.getElementById('about-bio-text');
  const aboutInterestsEl = document.getElementById('about-interests-text');
  const aboutLangEl = document.getElementById('about-languages-text');

  const credRowsEl = document.getElementById('cred-rows');
  const skillsRowsEl = document.getElementById('skills-rows');
  const contactListEl = document.getElementById('contact-direct-list');
  const menuAsideEl = document.getElementById('menu-aside-info');

  if (studioImgEl) {
    studioImgEl.src = profile.studioPortrait;
    studioImgEl.alt = `${profile.name} — studio portrait`;
  }
  if (aboutStatementEl) aboutStatementEl.textContent = profile.aboutStatement;
  if (aboutBioEl) aboutBioEl.textContent = profile.aboutSummary;
  if (aboutInterestsEl) aboutInterestsEl.textContent = profile.creativeInterests;
  if (aboutLangEl) aboutLangEl.textContent = profile.languages.join(' · ');

  if (credRowsEl) {
    credRowsEl.innerHTML = '';

    profile.experience.forEach((exp) => {
      const row = document.createElement('article');
      row.className = 'cred-row gsap-reveal';
      row.innerHTML = `
        <span class="cred-kicker">Practice · ${exp.period}</span>
        <h3 class="cred-title">${exp.role}</h3>
        <p class="cred-desc">${exp.details}</p>
      `;
      credRowsEl.appendChild(row);
    });

    profile.education.forEach((edu) => {
      const row = document.createElement('article');
      row.className = 'cred-row gsap-reveal';
      const kicker = edu.period ? `Education · ${edu.period}` : 'Training';
      row.innerHTML = `
        <span class="cred-kicker">${kicker}</span>
        <h3 class="cred-title">${edu.institution}</h3>
        <p class="cred-sub">${edu.credential}</p>
        <p class="cred-desc">${edu.details}</p>
      `;
      credRowsEl.appendChild(row);
    });
  }

  if (skillsRowsEl) {
    skillsRowsEl.innerHTML = '';
    profile.skills.forEach((skill) => {
      const row = document.createElement('div');
      row.className = 'skill-row gsap-reveal';
      row.innerHTML = `
        <div class="skill-row-left">
          <span class="skill-row-dot" aria-hidden="true"></span>
          <span class="skill-row-name">${skill.name}</span>
        </div>
        <span class="skill-row-domain">${skill.domain}</span>
      `;
      skillsRowsEl.appendChild(row);
    });
  }

  const emailAddress = (profile.contact.email || '').trim();
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}`;

  if (contactListEl) {
    contactListEl.innerHTML = `
      <a class="contact-row-link" href="${gmailComposeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Compose email to ${emailAddress} in Gmail">
        <div>
          <span class="contact-row-label">Email</span>
          <span class="contact-row-val">${emailAddress}</span>
        </div>
        <span aria-hidden="true">↗</span>
      </a>
      <a class="contact-row-link" href="tel:${profile.contact.phoneHref}">
        <div>
          <span class="contact-row-label">Phone</span>
          <span class="contact-row-val">${profile.contact.phoneDisplay}</span>
        </div>
        <span aria-hidden="true">↗</span>
      </a>
      <a class="contact-row-link" href="${profile.contact.behanceUrl}" target="_blank" rel="noopener noreferrer">
        <div>
          <span class="contact-row-label">Behance</span>
          <span class="contact-row-val">behance.net/abhijithcreates</span>
        </div>
        <span aria-hidden="true">↗</span>
      </a>
    `;
  }

  if (menuAsideEl) {
    menuAsideEl.innerHTML = `
      <div>
        <span class="menu-aside-label">Direct Contact</span>
        <a class="menu-aside-link" href="${gmailComposeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Compose email to ${emailAddress} in Gmail">${emailAddress}</a>
        <a class="menu-aside-link" href="tel:${profile.contact.phoneHref}">${profile.contact.phoneDisplay}</a>
      </div>
      <div>
        <span class="menu-aside-label">Behance Archive</span>
        <a class="menu-aside-link" href="${profile.contact.behanceUrl}" target="_blank" rel="noopener noreferrer">behance.net/abhijithcreates ↗</a>
      </div>
    `;
  }
}
