// Says which version of Maxwell the page's download button gives, and lists the earlier ones, from the public bucket that
// each merge into kfirs/maxwell publishes to
// (https://cobranch.app/kfirs/maxwell/blob/main/docs/maxwell/designs/releases.mdx). The button works without it.
(function () {
  "use strict";
  var bucketURL = "https://storage.googleapis.com/arikkfir-maxwell/";
  var listURL = "https://storage.googleapis.com/storage/v1/b/arikkfir-maxwell/o?prefix=releases/&matchGlob=**/release.json&fields=items(name,timeCreated)";
  var commitURL = "https://cobranch.app/kfirs/maxwell/commit/";
  var maxEarlierCount = 10;

  function fetchJSON(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) {
        throw new Error("fetching " + url + ": status " + response.status);
      }
      return response.json();
    });
  }

  // The date, the size and the commit of a release, as the content of element.
  function showFacts(element, release) {
    var date = new Date(release.builtAt).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" });
    var size = Math.max(1, Math.round(release.imageByteCount / 1e6)) + " MB";
    var link = document.createElement("a");
    link.href = commitURL + release.commit;
    link.textContent = release.commit.slice(0, 7);
    element.replaceChildren(date + " · " + size + " · commit ", link);
  }

  function earlierItem(release) {
    var version = document.createElement("b");
    version.textContent = "Version " + release.version;
    var facts = document.createElement("span");
    showFacts(facts, release);
    var text = document.createElement("p");
    text.append(version, " · ", facts);
    var download = document.createElement("a");
    download.href = bucketURL + release.imagePath;
    download.textContent = "Download";
    download.setAttribute("aria-label", "Download version " + release.version + ", commit " + release.commit.slice(0, 7));
    var item = document.createElement("li");
    item.append(text, download);
    return item;
  }

  function showEarlier(newest) {
    return fetchJSON(listURL).then(function (list) {
      var objects = (list.items || []).filter(function (object) {
        return object.name !== "releases/" + newest.commit + "/release.json";
      });
      objects.sort(function (a, b) {
        return Date.parse(b.timeCreated) - Date.parse(a.timeCreated);
      });
      return Promise.all(objects.slice(0, maxEarlierCount).map(function (object) {
        return fetchJSON(bucketURL + object.name).catch(function (err) {
          // One release that can't be read hides itself, not the others.
          console.error("reading one of Maxwell's releases:", err);
          return null;
        });
      }));
    }).then(function (results) {
      var releases = results.filter(Boolean);
      document.getElementById("earlier-list").replaceChildren(...releases.map(earlierItem));
      document.getElementById("earlier").hidden = releases.length === 0;
    });
  }

  fetchJSON(bucketURL + "latest/release.json").then(function (newest) {
    document.getElementById("newest-title").textContent = "Version " + newest.version;
    showFacts(document.getElementById("newest-facts"), newest);
    return showEarlier(newest);
  }).catch(function (err) {
    // The page still offers the newest version, so a visitor loses only the details.
    console.error("listing Maxwell's releases:", err);
  });
})();
