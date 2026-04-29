import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getRooms } from '../services/api';
import toast from 'react-hot-toast';
import { HiOutlineHome, HiOutlineSearch, HiOutlineUsers } from 'react-icons/hi';
import { MdMeetingRoom } from 'react-icons/md';

const RoomManagement = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await getRooms();
      setRooms(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const filtered = rooms
    .filter(r => filter === 'all' || r.status === filter)
    .filter(r => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return r.roomNumber.toLowerCase().includes(q) || r.block.toLowerCase().includes(q);
    });

  const stats = {
    total: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length
  };

  const filters = [
    { key: 'all', label: 'All', count: stats.total },
    { key: 'available', label: 'Available', count: stats.available },
    { key: 'occupied', label: 'Occupied', count: stats.occupied },
    { key: 'maintenance', label: 'Maintenance', count: stats.maintenance },
  ];

  if (loading) {
    return (
      <div className="page-container">
        <div className="mb-10"><div className="skeleton h-9 w-72 rounded-lg mb-3"></div></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-24 rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="skeleton h-[140px] rounded-xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-10 animate-fadeInUp">
        <h1 className="text-[26px] sm:text-[30px] font-bold text-white tracking-tight leading-tight">
          🏠 <span className="gradient-text">Room Occupancy</span>
        </h1>
        <p className="text-slate-400 text-[13px] mt-2">Manage hostel rooms and view student allocations</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
        <div className="glass-card-static p-4 border-l-4 border-indigo-500">
          <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">Total Rooms</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="glass-card-static p-4 border-l-4 border-emerald-500">
          <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">Available</p>
          <p className="text-2xl font-bold text-white">{stats.available}</p>
        </div>
        <div className="glass-card-static p-4 border-l-4 border-amber-500">
          <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">Occupied</p>
          <p className="text-2xl font-bold text-white">{stats.occupied}</p>
        </div>
        <div className="glass-card-static p-4 border-l-4 border-red-400">
          <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-1">Maintenance</p>
          <p className="text-2xl font-bold text-white">{stats.maintenance}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-8 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
        <div className="search-bar w-full sm:w-80">
          <HiOutlineSearch className="search-icon" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" placeholder="Search rooms..." />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`filter-tab ${filter === f.key ? 'filter-tab-active' : ''}`}>
              {f.label}
              <span className="filter-count">{f.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Room Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card-static p-16 text-center animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-4">
            <MdMeetingRoom className="text-2xl text-slate-600" />
          </div>
          <h3 className="text-base font-semibold text-slate-300 mb-1">No rooms found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((room, i) => {
            const isFull = room.occupants?.length >= room.capacity;
            const statusColor = room.status === 'available' && !isFull ? 'text-emerald-400' :
                                room.status === 'occupied' || isFull ? 'text-amber-400' : 'text-red-400';
            
            return (
              <div 
                key={room._id} 
                className="glass-card p-5 animate-fadeInUp cursor-pointer hover:bg-slate-800/40 relative overflow-hidden"
                style={{ animationDelay: `${i * 30}ms`, animationFillMode: 'forwards' }}
              >
                {/* Visual Occupancy Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
                  <div 
                    className={`h-full transition-all duration-500 ${isFull ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    style={{ width: `${(room.occupants?.length || 0) / room.capacity * 100}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <MdMeetingRoom className="text-indigo-400" /> {room.roomNumber}
                    </h3>
                    <p className="text-[12px] text-slate-400 mt-1">Block {room.block} • Floor {room.floor}</p>
                  </div>
                  <span className={`text-[10px] uppercase font-bold tracking-wider ${statusColor}`}>
                    {room.status === 'available' && isFull ? 'Occupied' : room.status}
                  </span>
                </div>

                {/* Occupancy Info */}
                <div className="bg-slate-800/40 rounded-lg p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase flex items-center gap-1.5"><HiOutlineUsers /> Occupants</span>
                    <span className="text-[12px] font-bold text-white">{room.occupants?.length || 0} <span className="text-slate-500 font-normal">/ {room.capacity}</span></span>
                  </div>
                  
                  {room.occupants?.length > 0 ? (
                    <div className="space-y-1 mt-3 border-t border-slate-700/50 pt-2">
                      {room.occupants.map(occ => (
                        <div key={occ._id} className="text-[12px] text-slate-300 truncate">
                          • {occ.name}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic text-center mt-2">Room is empty</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RoomManagement;
