import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  
  // State for the Facebook Reel
  const [reelInput, setReelInput] = useState('');
  
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '', month: '', day: '', year: '', description: '', status: 'future', image: '', albumUrl: ''
  });

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
      } else {
        setLoading(false);
        fetchEvents();
        fetchReelSetting(); // Load the reel when dashboard opens!
      }
    };
    checkSession();
  }, [navigate]);

  const fetchEvents = async () => {
    const { data } = await supabase.from('events').select('*').order('id', { ascending: false });
    if (data) setEvents(data);
  };

  // NEW: Fetch the current Reel URL from the database
  const fetchReelSetting = async () => {
    const { data } = await supabase
      .from('homepage_settings')
      .select('fb_reel_url')
      .eq('id', 1)
      .single();
      
    if (data) setReelInput(data.fb_reel_url);
  };

  // NEW: Save the updated Reel URL to the database
  const updateReelUrl = async () => {
    const { error } = await supabase
      .from('homepage_settings')
      .update({ fb_reel_url: reelInput })
      .eq('id', 1);
      
    if (error) {
      alert('Error saving reel: ' + error.message);
    } else {
      alert('Reel updated successfully!');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingId) {
      const { error } = await supabase.from('events').update(formData).eq('id', editingId);
      if (!error) {
        resetForm();
        fetchEvents();
      } else {
        console.error("Error updating event:", error);
      }
    } else {
      const { error } = await supabase.from('events').insert([formData]);
      if (!error) {
        resetForm();
        fetchEvents(); 
      } else {
        console.error("Error adding event:", error);
      }
    }
  };

  const handleEditClick = (event) => {
    setEditingId(event.id);
    setFormData({
      title: event.title,
      month: event.month,
      day: event.day,
      year: event.year,
      description: event.description,
      status: event.status,
      image: event.image || '',
      albumUrl: event.albumUrl || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ title: '', month: '', day: '', year: '', description: '', status: 'future', image: '', albumUrl: '' });
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'future' ? 'past' : 'future';
    await supabase.from('events').update({ status: newStatus }).eq('id', id);
    fetchEvents();
  };

  const handleDeleteEvent = async (id) => {
    const isConfirmed = window.confirm("Are you sure you want to completely delete this event? This cannot be undone.");
    if (isConfirmed) {
      await supabase.from('events').delete().eq('id', id);
      fetchEvents();
    }
  };

  if (loading) return null;

  return (
    <div className="dashboard-container">
      
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>

      {/* NEW: Homepage Reel Control Panel */}
      <div style={{ marginBottom: '30px', padding: '20px', background: '#1a1a1a', borderRadius: '8px', border: '1px solid #333' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', color: 'white' }}>Homepage Featured Reel</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            value={reelInput} 
            onChange={(e) => setReelInput(e.target.value)} 
            placeholder="Paste Facebook Reel URL here..."
            style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #444', background: '#222', color: 'white' }}
          />
          <button onClick={updateReelUrl} style={{ padding: '10px 20px', background: '#e50914', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            Save Reel
          </button>
        </div>
      </div>
      
      <div className="dashboard-grid">
        
        {/* FORM COLUMN */}
        <div className="form-card">
          <h3>{editingId ? 'Edit Event' : 'Add New Event'}</h3>
          
          <form className="event-form" onSubmit={handleSubmit}>
            <input className="form-input" required placeholder="Event Title (e.g. ROOTED)" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            
            <div className="form-row">
              <input className="form-input" required placeholder="Month" value={formData.month} onChange={e => setFormData({...formData, month: e.target.value})} />
              <input className="form-input" required placeholder="Day" value={formData.day} onChange={e => setFormData({...formData, day: e.target.value})} />
              <input className="form-input" required placeholder="Year" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
            </div>
            
            <textarea className="form-textarea" required placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <input className="form-input" placeholder="Thumbnail Image URL (Optional)" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
            <input className="form-input" placeholder="Google Photos Album Link (Optional)" value={formData.albumUrl} onChange={e => setFormData({...formData, albumUrl: e.target.value})} />

            <select className="form-select" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
              <option value="future">Future Event</option>
              <option value="past">Past Event</option>
            </select>
            
            <button type="submit" className={`btn-submit ${editingId ? 'editing' : ''}`}>
              {editingId ? 'UPDATE EVENT' : 'SAVE EVENT'}
            </button>
            
            {editingId && (
              <button type="button" className="btn-cancel" onClick={resetForm}>
                CANCEL EDIT
              </button>
            )}
          </form>
        </div>

        {/* LIVE EVENTS COLUMN */}
        <div>
          <h3 style={{ marginTop: 0 }}>Live Events ({events.length})</h3>
          <div className="events-list">
            {events.length === 0 ? (
              <p className="empty-state">No events found. Add one on the left!</p>
            ) : (
              events.map(event => (
                <div key={event.id} className="event-item">
                  
                  <div className="event-details">
                    <span className="event-status">{event.status}</span>
                    <h4 className="event-title">{event.title}</h4>
                    <p className="event-date">{event.month} {event.day}, {event.year}</p>
                  </div>
                  
                  <div className="event-actions">
                    <button className="btn-action" onClick={() => toggleStatus(event.id, event.status)}>
                      Make {event.status === 'future' ? 'Past' : 'Future'}
                    </button>
                    
                    <button className="btn-action edit" onClick={() => handleEditClick(event)}>
                      Edit
                    </button>
                    
                    <button className="btn-action delete" onClick={() => handleDeleteEvent(event.id)}>
                      Delete
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}