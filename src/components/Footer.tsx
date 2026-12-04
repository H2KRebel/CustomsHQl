const GITHUB_USER = 'H2KRebel';
const GITHUB_URL = `https://github.com/${GITHUB_USER}`;

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-(--page-width) px-(--page-pad) py-6 text-center">
        <p className="text-sm text-muted">
          Made by{' '}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-fg underline-offset-4 transition-colors hover:text-accent hover:underline"
          >
            {GITHUB_USER}
          </a>
        </p>
        <p className="mx-auto mt-2 max-w-3xl text-xs leading-relaxed text-muted">
          Hero and agent artwork belongs to NetEase Games, Marvel and Riot Games. CustomsHQ isn&apos;t endorsed by Riot
          Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or
          managing Riot Games properties. Riot Games and all associated properties are trademarks or registered
          trademarks of Riot Games, Inc.
        </p>
      </div>
    </footer>
  );
}
