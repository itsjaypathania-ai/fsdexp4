import { memo, useCallback, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Instagram,
  Linkedin,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import "./styles.css";

const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const channelIcons = {
  Instagram,
  LinkedIn: Linkedin,
  Newsletter: Send,
};

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return date;
  });
}

function createInitialPosts(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const post = (day, time, title, channel, status = "scheduled") => ({
    id: crypto.randomUUID(),
    date: toDateKey(new Date(year, month, day)),
    time,
    title,
    channel,
    status,
  });

  return [
    post(3, "09:30", "Studio notes: finding the visual rhythm", "Newsletter", "published"),
    post(7, "12:15", "Behind the scenes: prototype review", "Instagram"),
    post(12, "08:45", "Three lessons from the latest launch", "LinkedIn"),
    post(18, "17:30", "A quieter approach to creative planning", "Newsletter"),
    post(22, "11:00", "Color study from this week's workshop", "Instagram", "draft"),
    post(27, "14:20", "What our audience asked for next", "LinkedIn"),
  ];
}

const PostCard = memo(function PostCard({ post, onSelect, onDragStart }) {
  const ChannelIcon = channelIcons[post.channel] ?? Send;

  return (
    <button
      className={`post-card post-card--${post.status}`}
      draggable
      onClick={() => onSelect(post)}
      onDragStart={(event) => onDragStart(event, post.id)}
      type="button"
    >
      <span className="post-card__meta">
        <ChannelIcon aria-hidden="true" size={12} strokeWidth={1.8} />
        {post.time}
      </span>
      <span className="post-card__title">{post.title}</span>
    </button>
  );
});

function App() {
  const today = useMemo(() => new Date(), []);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [posts, setPosts] = useState(() => createInitialPosts(today));
  const [selectedPost, setSelectedPost] = useState(null);
  const [composerDate, setComposerDate] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("10:00");
  const [newChannel, setNewChannel] = useState("Instagram");

  const calendarDays = useMemo(() => getMonthGrid(visibleMonth), [visibleMonth]);
  const postsByDate = useMemo(() => {
    return posts.reduce((grouped, post) => {
      grouped[post.date] = [...(grouped[post.date] ?? []), post].sort((a, b) =>
        a.time.localeCompare(b.time),
      );
      return grouped;
    }, {});
  }, [posts]);

  const changeMonth = useCallback((offset) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }, []);

  const openComposer = useCallback((date) => {
    setSelectedPost(null);
    setComposerDate(toDateKey(date));
    setNewTitle("");
  }, []);

  const selectPost = useCallback((post) => {
    setComposerDate(null);
    setSelectedPost(post);
  }, []);

  const handleDragStart = useCallback((event, postId) => {
    event.dataTransfer.setData("text/plain", postId);
    event.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDrop = useCallback((event, date) => {
    event.preventDefault();
    const postId = event.dataTransfer.getData("text/plain");
    const nextDate = toDateKey(date);
    setPosts((current) =>
      current.map((post) => (post.id === postId ? { ...post, date: nextDate } : post)),
    );
  }, []);

  function addPost(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title || !composerDate) return;

    setPosts((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        date: composerDate,
        time: newTime,
        title,
        channel: newChannel,
        status: "scheduled",
      },
    ]);
    setComposerDate(null);
    setNewTitle("");
  }

  function deleteSelectedPost() {
    if (!selectedPost) return;
    setPosts((current) => current.filter((post) => post.id !== selectedPost.id));
    setSelectedPost(null);
  }

  const monthLabel = visibleMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const scheduledCount = posts.filter((post) => post.status === "scheduled").length;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#calendar" aria-label="Tempo calendar home">
          <span className="brand__mark">T</span>
          <span>
            <strong>Tempo</strong>
            <small>Editorial calendar</small>
          </span>
        </a>

        <div className="topbar__summary" aria-label="Publishing summary">
          <span><strong>{scheduledCount}</strong> scheduled</span>
          <span><strong>{posts.length}</strong> total posts</span>
        </div>

        <button className="primary-button" onClick={() => openComposer(today)} type="button">
          <Plus aria-hidden="true" size={17} />
          New post
        </button>
      </header>

      <section className="workspace" id="calendar">
        <div className="calendar-heading">
          <div>
            <p className="eyebrow">Publishing cadence</p>
            <h1>{monthLabel}</h1>
          </div>

          <div className="calendar-controls">
            <button className="today-button" onClick={() => setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1))} type="button">
              Today
            </button>
            <div className="month-switcher">
              <button aria-label="Previous month" onClick={() => changeMonth(-1)} type="button">
                <ChevronLeft aria-hidden="true" size={19} />
              </button>
              <button aria-label="Next month" onClick={() => changeMonth(1)} type="button">
                <ChevronRight aria-hidden="true" size={19} />
              </button>
            </div>
          </div>
        </div>

        <div className="calendar-frame">
          <div className="weekday-row" aria-hidden="true">
            {dayNames.map((day) => <span key={day}>{day}</span>)}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((date) => {
              const dateKey = toDateKey(date);
              const dayPosts = postsByDate[dateKey] ?? [];
              const isCurrentMonth = date.getMonth() === visibleMonth.getMonth();
              const isToday = dateKey === toDateKey(today);

              return (
                <div
                  className={`calendar-day${isCurrentMonth ? "" : " calendar-day--muted"}`}
                  key={dateKey}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => handleDrop(event, date)}
                >
                  <button
                    className={`date-number${isToday ? " date-number--today" : ""}`}
                    aria-label={`Add post on ${date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`}
                    onClick={() => openComposer(date)}
                    type="button"
                  >
                    {date.getDate()}
                  </button>

                  <div className="day-posts">
                    {dayPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onSelect={selectPost}
                        onDragStart={handleDragStart}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="calendar-legend">
          <span><i className="legend-dot legend-dot--scheduled" />Scheduled</span>
          <span><i className="legend-dot legend-dot--draft" />Draft</span>
          <span><i className="legend-dot legend-dot--published" />Published</span>
          <p>Drag a post to reschedule it.</p>
        </footer>
      </section>

      {(composerDate || selectedPost) && (
        <div className="drawer-backdrop" onMouseDown={() => { setComposerDate(null); setSelectedPost(null); }}>
          <aside className="editor-drawer" onMouseDown={(event) => event.stopPropagation()} aria-label="Post editor">
            {composerDate ? (
              <form onSubmit={addPost}>
                <p className="eyebrow">New post</p>
                <h2>Shape the next story.</h2>
                <p className="drawer-date">
                  <CalendarDays aria-hidden="true" size={16} />
                  {new Date(`${composerDate}T12:00:00`).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </p>

                <label>
                  Post title
                  <textarea autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="What are you sharing?" rows="4" />
                </label>

                <div className="field-row">
                  <label>
                    Time
                    <input type="time" value={newTime} onChange={(event) => setNewTime(event.target.value)} />
                  </label>
                  <label>
                    Channel
                    <select value={newChannel} onChange={(event) => setNewChannel(event.target.value)}>
                      {Object.keys(channelIcons).map((channel) => <option key={channel}>{channel}</option>)}
                    </select>
                  </label>
                </div>

                <button className="drawer-submit" disabled={!newTitle.trim()} type="submit">Schedule post</button>
              </form>
            ) : (
              <div>
                <p className="eyebrow">Post details</p>
                <h2>{selectedPost.title}</h2>
                <div className="detail-list">
                  <p><CalendarDays aria-hidden="true" size={17} />{new Date(`${selectedPost.date}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                  <p><Clock3 aria-hidden="true" size={17} />{selectedPost.time}</p>
                  <p><Send aria-hidden="true" size={17} />{selectedPost.channel}</p>
                </div>
                <span className={`status-chip status-chip--${selectedPost.status}`}>{selectedPost.status}</span>
                <button className="delete-button" onClick={deleteSelectedPost} type="button">
                  <Trash2 aria-hidden="true" size={16} />
                  Delete post
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
