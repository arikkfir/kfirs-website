"""Checks the site before it ships: every local link of every page names a file the site serves, and every file of the
site is in a ConfigMap of the kustomization, which is what the Deployment mounts.

Usage: python3 -I scripts/check_site.py www
"""

import html.parser
import pathlib
import re
import sys
import urllib.parse


class Links(html.parser.HTMLParser):
    """Collects the href and src attributes of a page."""

    def __init__(self) -> None:
        super().__init__()
        self.links: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if name in ("href", "src") and value:
                self.links.append(value)


def served(site: pathlib.Path, path: str) -> bool:
    """Whether Caddy answers path with a file of site: as is, as a directory's index.html, or with .html added."""
    target = site / path.lstrip("/")
    return target.is_file() or (target / "index.html").is_file() or target.with_name(target.name + ".html").is_file()


def broken_links(site: pathlib.Path) -> list[str]:
    problems = []
    for page in sorted(site.rglob("*.html")):
        parser = Links()
        parser.feed(page.read_text(encoding="utf-8"))
        for link in parser.links:
            url = urllib.parse.urlsplit(link)
            if url.scheme or url.netloc or not url.path:
                continue
            path = url.path if url.path.startswith("/") else "/" + str((page.parent / url.path).relative_to(site))
            # A domain's own pages come first, then what the sites share.
            site_directory = site / page.relative_to(site).parts[0]
            if not served(site_directory, path) and not served(site, path):
                problems.append(f"{page.relative_to(site)}: {link} names no file of the site")
    return problems


def unlisted_files(www: pathlib.Path, site: pathlib.Path) -> list[str]:
    kustomization = (www / "kustomization.yaml").read_text(encoding="utf-8")
    listed = set(re.findall(r"^\s+- (?:[^=\s]+=)?(site/\S+)$", kustomization, re.MULTILINE))
    files = {str(f.relative_to(www)) for f in site.rglob("*") if f.is_file()}
    problems = [f"{f} is in no ConfigMap of kustomization.yaml" for f in sorted(files - listed)]
    problems += [f"{f}, in kustomization.yaml, is no file" for f in sorted(listed - files)]
    return problems


def main() -> int:
    www = pathlib.Path(sys.argv[1])
    site = www / "site"
    problems = broken_links(site) + unlisted_files(www, site)
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"{len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
