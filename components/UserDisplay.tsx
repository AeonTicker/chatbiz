'use client';

const UserDisplay = ({ user }: { user: { email?: string } }) => {
    if (!user?.email) {
      return <p>No user data available</p>; // ✅ Handles cases where user is missing
    }
  
    return (
      <div className="p-4 bg-white text-black pl-9 mb-4">
        <p className="text-lg font-semibold">Hello {user.email}</p>
      </div>
    );
  };
  
  export default UserDisplay;
  