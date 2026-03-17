import React from 'react';
import { Link } from 'react-router-dom';

/**
 * STATEFUL CLASS COMPONENT
 * Uses this.state and this.setState for local state (e.g., hover effect)
 */
class DashboardCard extends React.Component {
  constructor(props) {
    super(props);
    this.state = { isHovered: false };
  }

  handleMouseEnter = () => this.setState({ isHovered: true });
  handleMouseLeave = () => this.setState({ isHovered: false });

  render() {
    const { title, path, desc, icon } = this.props;
    const { isHovered } = this.state;

    return (
      <Link
        to={path}
        className={`dashboard-card ${isHovered ? 'hovered' : ''}`}
        onMouseEnter={this.handleMouseEnter}
        onMouseLeave={this.handleMouseLeave}
      >
        {icon && <span className="card-icon">{icon}</span>}
        <h3>{title}</h3>
        <p>{desc}</p>
      </Link>
    );
  }
}

export default DashboardCard;
