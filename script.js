
/* =====================================================
   MY NATURE ADVENTURE - MOUNT MAKILING
   Supabase Community Website
   ===================================================== */

// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = "sb_publishable_dPV8nRcPsVSKIOSRtTz3HQ_4g91rucR";

// Replace this with your Supabase publishable key.
// Never use your secret key or service_role key here.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dPV8nRcPsVSKIOSRtTz3HQ_4g91rucR";

document.addEventListener("DOMContentLoaded", async () => {

  // CHECK SUPABASE CONFIGURATION
  if (
    !window.supabase ||
    SUPABASE_PUBLISHABLE_KEY.includes("PASTE_YOUR")
  ) {
    alert("Please add your Supabase publishable key in script.js.");
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  // HTML ELEMENTS
  const signupForm = document.getElementById("signupForm");
  const loginForm = document.getElementById("loginForm");
  const logoutButton = document.getElementById("logoutButton");
  const authStatus = document.getElementById("authStatus");
  const memberStatus = document.getElementById("memberStatus");

  const uploadForm = document.getElementById("uploadForm");
  const photoFile = document.getElementById("photoFile");
  const uploadStatus = document.getElementById("uploadStatus");
  const imagePreview = document.getElementById("imagePreview");

  const gallery = document.getElementById("photoGallery");
  const storiesForm = document.getElementById("storyForm");
  const storiesFeed = document.getElementById("storiesFeed");

  const commentForm = document.getElementById("commentForm");
  const commentsList = document.getElementById("commentsList");

  const messageForm = document.getElementById("messageForm");
  const messageStatus = document.getElementById("messageStatus");

  const mascot = document.querySelector(
    ".mountain-character, .mountain-mascot"
  );

  let currentUser = null;
  let hikes = [];

  // HELPER FUNCTIONS
  function setStatus(element, message, isError = false) {
    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#c0392b" : "#237a45";
  }

  function celebrate() {
    if (!mascot) return;

    mascot.classList.remove("happy-bounce");
    void mascot.offsetWidth;
    mascot.classList.add("happy-bounce");
  }

  function escapeText(value) {
    return String(value ?? "");
  }

  function today() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  }

  function requireLogin() {
    if (currentUser) return true;

    alert("Please register or log in before sharing your adventure.");
    document.getElementById("memberAccount")?.scrollIntoView({
      behavior: "smooth"
    });

    return false;
  }

  // ADD MISSING HIKING DETAILS TO PHOTO FORM
  function addMissingField(id, labelText, type, beforeElement, options = {}) {
    let field = document.getElementById(id);

    if (field) return field;

    const label = document.createElement("label");
    label.htmlFor = id;
    label.textContent = labelText;

    field = document.createElement("input");
    field.type = type;
    field.id = id;
    field.name = id;

    if (options.placeholder) {
      field.placeholder = options.placeholder;
    }

    if (options.min !== undefined) field.min = options.min;
    if (options.step !== undefined) field.step = options.step;

    if (options.required) field.required = true;

    if (type === "date") field.value = today();

    uploadForm.insertBefore(label, beforeElement);
    uploadForm.insertBefore(field, beforeElement);

    return field;
  }

  if (uploadForm) {
    const fileLabel = uploadForm.querySelector('label[for="photoFile"]');

    addMissingField(
      "locationName",
      "Hiking Location",
      "text",
      fileLabel,
      { placeholder: "Example: Mount Makiling Trail", required: true }
    );

    addMissingField(
      "distanceKm",
      "Distance (kilometers)",
      "number",
      fileLabel,
      { placeholder: "Example: 5", min: "0", step: "0.01" }
    );

    addMissingField(
      "hikeDate",
      "Date of Adventure",
      "date",
      fileLabel
    );
  }

  // 2. MEMBER REGISTRATION
  if (signupForm) {
    signupForm.addEventListener("submit", async event => {
      event.preventDefault();

      const name = document.getElementById("signupName")?.value.trim();
      const email = document.getElementById("signupEmail")?.value.trim();
      const password = document.getElementById("signupPassword")?.value;

      if (!name || !email || !password) {
        setStatus(authStatus, "Please complete all registration fields.", true);
        return;
      }

      setStatus(authStatus, "Creating your account...");

      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name
          }
        }
      });

      if (error) {
        setStatus(authStatus, error.message, true);
        return;
      }

      if (data.session && data.user) {
        await saveProfile(name);
        setStatus(authStatus, "Welcome! Your account has been created.");
      } else {
        setStatus(
          authStatus,
          "Registration successful! Please check your email to confirm your account before logging in."
        );
      }

      signupForm.reset();
    });
  }

  // 3. MEMBER LOGIN
  if (loginForm) {
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();

      const email = document.getElementById("loginEmail")?.value.trim();
      const password = document.getElementById("loginPassword")?.value;

      setStatus(authStatus, "Logging in...");

      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setStatus(authStatus, error.message, true);
        return;
      }

      loginForm.reset();
      setStatus(authStatus, "Login successful! Welcome back.");
    });
  }

  // 4. SAVE MEMBER PROFILE
  async function saveProfile(displayName) {
    if (!currentUser) return;

    const { error } = await db
      .from("profiles")
      .upsert({
        id: currentUser.id,
        display_name:
          displayName ||
          currentUser.user_metadata?.display_name ||
          currentUser.email
      });

    if (error) {
      console.error("Profile update:", error.message);
    }
  }

  // 5. LOGOUT
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      const { error } = await db.auth.signOut();

      if (error) {
        setStatus(authStatus, error.message, true);
      } else {
        setStatus(authStatus, "You have logged out.");
      }
    });
  }

  // 6. UPDATE MEMBER DISPLAY
  function updateMemberDisplay() {
    if (currentUser) {
      const name =
        currentUser.user_metadata?.display_name ||
        currentUser.email;

      if (memberStatus) {
        memberStatus.textContent = `Welcome, ${name}! You are logged in.`;
      }

      if (logoutButton) logoutButton.hidden = false;
    } else {
      if (memberStatus) {
        memberStatus.textContent = "You are browsing as a visitor.";
      }

      if (logoutButton) logoutButton.hidden = true;
    }
  }

  // 7. CHECK CURRENT LOGIN
  const { data: sessionData } = await db.auth.getSession();

  currentUser = sessionData.session?.user || null;
  updateMemberDisplay();

  db.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;
    updateMemberDisplay();

    if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
      setTimeout(() => loadHikes(), 0);
    }
  });

  // 8. PHOTO PREVIEW
  if (photoFile && imagePreview) {
    photoFile.addEventListener("change", () => {
      imagePreview.innerHTML = "";

      const file = photoFile.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        setStatus(uploadStatus, "Please choose an image.", true);
        photoFile.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setStatus(uploadStatus, "Maximum photo size is 5 MB.", true);
        photoFile.value = "";
        return;
      }

      const image = document.createElement("img");
      image.src = URL.createObjectURL(file);
      image.alt = "Photo preview";
      image.style.maxWidth = "250px";
      image.style.borderRadius = "12px";

      imagePreview.appendChild(image);
    });
  }

  // 9. UPLOAD PHOTO TO SUPABASE STORAGE
  if (uploadForm) {
    uploadForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!requireLogin()) return;

      const title =
        document.getElementById("photoTitle")?.value.trim();

      const description =
        document.getElementById("photoDescription")?.value.trim();

      const location =
        document.getElementById("locationName")?.value.trim();

      const distance =
        Number(document.getElementById("distanceKm")?.value || 0);

      const hikeDate =
        document.getElementById("hikeDate")?.value || today();

      const file = photoFile?.files?.[0];

      if (!title || !location || !file) {
        setStatus(
          uploadStatus,
          "Please enter a title, location, and photo.",
          true
        );
        return;
      }

      if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
        setStatus(uploadStatus, "Only JPG, PNG, and WebP are allowed.", true);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setStatus(uploadStatus, "Your photo must be 5 MB or smaller.", true);
        return;
      }

      if (!Number.isFinite(distance) || distance < 0) {
        setStatus(uploadStatus, "Enter a valid hiking distance.", true);
        return;
      }

      setStatus(uploadStatus, "Uploading your photo...");

      const extension = file.name.split(".").pop().toLowerCase();
      const filePath =
        `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

      // Upload the photo
      const { error: storageError } = await db.storage
        .from("hiking-photos")
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (storageError) {
        setStatus(uploadStatus, storageError.message, true);
        return;
      }

      // Get public photo URL
      const { data: publicData } = db.storage
        .from("hiking-photos")
        .getPublicUrl(filePath);

      // Save hiking post in database
      const { error: insertError } = await db
        .from("hikes")
        .insert({
          user_id: currentUser.id,
          title,
          location_name: location,
          distance_km: distance,
          description,
          image_url: publicData.publicUrl,
          hike_date: hikeDate
        });

      if (insertError) {
        setStatus(uploadStatus, insertError.message, true);
        return;
      }

      uploadForm.reset();

      if (imagePreview) imagePreview.innerHTML = "";

      const dateInput = document.getElementById("hikeDate");
      if (dateInput) dateInput.value = today();

      setStatus(uploadStatus, "Your hiking photo has been shared! 🌿");

      celebrate();
      await loadHikes();
    });
  }

  // 10. CREATE A HIKING STORY
  if (storiesForm) {
    storiesForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!requireLogin()) return;

      const title =
        document.getElementById("storyTitle")?.value.trim();

      const description =
        document.getElementById("storyContent")?.value.trim();

      if (!title || !description) {
        alert("Please enter your story title and description.");
        return;
      }

      const { error } = await db.from("hikes").insert({
        user_id: currentUser.id,
        title,
        location_name: "Mount Makiling",
        distance_km: 0,
        description,
        image_url: null,
        hike_date: today()
      });

      if (error) {
        alert(error.message);
        return;
      }

      storiesForm.reset();
      celebrate();
      alert("Your hiking story has been shared!");

      await loadHikes();
    });
  }

  // 11. DISPLAY HIKING POSTS, PHOTOS, LIKES AND COMMENTS
  async function loadHikes() {
    const { data, error } = await db
      .from("hikes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Could not load hikes:", error.message);
      setStatus(uploadStatus, error.message, true);
      return;
    }

    hikes = data || [];

    await renderHikes();
  }

  async function renderHikes() {
    if (gallery) gallery.innerHTML = "";
    if (storiesFeed) storiesFeed.innerHTML = "";

    if (hikes.length === 0) {
      if (gallery) {
        gallery.textContent = "No photos yet. Be the first to share!";
      }

      if (storiesFeed) {
        storiesFeed.textContent = "Be the first to share an adventure!";
      }

      return;
    }

    const { data: allLikes } = await db
      .from("likes")
      .select("hike_id,user_id");

    const likes = allLikes || [];

    for (const hike of hikes) {
      const card = document.createElement("article");
      card.className = "photo-card story-card";

      const heading = document.createElement("h3");
      heading.textContent = escapeText(hike.title || "Hiking Adventure");
      card.appendChild(heading);

      const location = document.createElement("p");
      location.textContent = `📍 ${escapeText(hike.location_name)}`;
      card.appendChild(location);

      const distance = document.createElement("p");
      distance.textContent = `🥾 ${Number(hike.distance_km || 0)} km`;
      card.appendChild(distance);

      const date = document.createElement("p");
      date.textContent = `📅 ${escapeText(hike.hike_date || "")}`;
      card.appendChild(date);

      if (hike.image_url) {
        const image = document.createElement("img");
        image.src = hike.image_url;
        image.alt = escapeText(hike.title);
        image.loading = "lazy";
        card.appendChild(image);
      }

      const description = document.createElement("p");
      description.textContent = escapeText(hike.description);
      card.appendChild(description);

      // LIKE BUTTON
      const postLikes = likes.filter(
        like => like.hike_id === hike.id
      );

      const likeButton = document.createElement("button");
      likeButton.type = "button";
      likeButton.textContent = `❤️ ${postLikes.length} Likes`;

      const alreadyLiked = currentUser &&
        postLikes.some(like => like.user_id === currentUser.id);

      if (alreadyLiked) {
        likeButton.textContent = `❤️ ${postLikes.length} Liked`;
      }

      likeButton.addEventListener("click", async () => {
        if (!requireLogin()) return;

        if (alreadyLiked) {
          const { error } = await db
            .from("likes")
            .delete()
            .eq("hike_id", hike.id)
            .eq("user_id", currentUser.id);

          if (error) alert(error.message);
        } else {
          const { error } = await db.from("likes").insert({
            hike_id: hike.id,
            user_id: currentUser.id
          });

          if (error) alert(error.message);
        }

        await renderHikes();
      });

      card.appendChild(likeButton);

      // COMMENTS FOR THIS POST
      const commentsHeading = document.createElement("h4");
      commentsHeading.textContent = "💬 Comments";
      card.appendChild(commentsHeading);

      const { data: postComments, error: commentError } = await db
        .from("comments")
        .select("*")
        .eq("hike_id", hike.id)
        .order("created_at", { ascending: true });

      if (commentError) {
        console.error(commentError.message);
      }

      (postComments || []).forEach(comment => {
        const paragraph = document.createElement("p");
        paragraph.textContent =
          `${comment.user_id === currentUser?.id ? "You" : "Hiker"}: ${comment.body}`;
        card.appendChild(paragraph);
      });

      // COMMENT FORM
      const form = document.createElement("form");
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "Write a comment...";
      input.required = true;

      const button = document.createElement("button");
      button.type = "submit";
      button.textContent = "Post Comment";

      form.append(input, button);

      form.addEventListener("submit", async event => {
        event.preventDefault();

        if (!requireLogin()) return;

        const body = input.value.trim();
        if (!body) return;

        button.disabled = true;

        const { error } = await db.from("comments").insert({
          hike_id: hike.id,
          user_id: currentUser.id,
          body
        });

        button.disabled = false;

        if (error) {
          alert(error.message);
          return;
        }

        await renderHikes();
      });

      card.appendChild(form);

      if (gallery && hike.image_url) {
        gallery.appendChild(card.cloneNode(true));
      }

      if (storiesFeed) {
        storiesFeed.appendChild(card);
      }
    }
  }

  // 12. COMMUNITY COMMENT FORM
  // This form lets members select an existing hiking post.
  if (commentForm) {
    let postSelect = document.getElementById("commentHikeId");

    if (!postSelect) {
      postSelect = document.createElement("select");
      postSelect.id = "commentHikeId";
      postSelect.required = true;

      const label = document.createElement("label");
      label.htmlFor = "commentHikeId";
      label.textContent = "Choose a hiking post";

      const textArea = document.getElementById("commentText");

      commentForm.insertBefore(label, textArea);
      commentForm.insertBefore(postSelect, textArea);
    }

    if (commentsList) {
      commentsList.textContent =
        "Choose a hiking post above to leave a comment.";
    }

    commentForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!requireLogin()) return;

      const hikeId = Number(postSelect.value);
      const body = document.getElementById("commentText")?.value.trim();

      if (!hikeId || !body) {
        alert("Please select a post and enter a comment.");
        return;
      }

      const { error } = await db.from("comments").insert({
        hike_id: hikeId,
        user_id: currentUser.id,
        body
      });

      if (error) {
        alert(error.message);
        return;
      }

      commentForm.reset();
      await loadHikes();

      if (commentsList) {
        commentsList.textContent = "Your comment has been posted!";
      }
    });
  }

  // UPDATE THE COMMUNITY POST SELECTOR
  async function updateCommentSelector() {
    const select = document.getElementById("commentHikeId");
    if (!select) return;

    select.innerHTML = "";

    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = "Select a hiking post";
    select.appendChild(firstOption);

    hikes.forEach(hike => {
      const option = document.createElement("option");
      option.value = hike.id;
      option.textContent = hike.title || hike.location_name;
      select.appendChild(option);
    });
  }

  // 13. COMMUNITY INBOX NOTICE
  // Private member-to-member messaging needs a separate
  // messages table and security policies in Supabase.
  if (messageForm) {
    messageForm.addEventListener("submit", event => {
      event.preventDefault();

      setStatus(
        messageStatus,
        "The private inbox is not connected yet. We will set up member-to-member messaging next.",
        true
      );
    });
  }

  // 14. MOBILE NAVIGATION
  const menuButton = document.getElementById("menuButton");
  const navigation =
    document.getElementById("mainNavigation") ||
    document.querySelector(".main-header nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("show");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 15. MOUNTAIN MASCOT
  if (mascot) {
    mascot.addEventListener("click", () => {
      celebrate();
      alert("Welcome to Mount Makiling! 🌿 Protect nature and leave no trace.");
    });
  }

  // 16. REALTIME UPDATES
  db.channel("makiling-community-updates")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "hikes" },
      () => loadHikes()
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "likes" },
      () => loadHikes()
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "comments" },
      () => loadHikes()
    )
    .subscribe();

  // 17. INITIAL WEBSITE LOAD
  await loadHikes();
  await updateCommentSelector();

  // Refresh the comment selector after loading posts.
  const originalLoadHikes = loadHikes;

  // Keep the selector synchronized with the latest posts.
  await updateCommentSelector();

});
