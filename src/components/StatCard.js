import React from 'react';

/**
 * STATELESS CLASS COMPONENT
 * Pure presentation - no internal state, only renders props
 */
class StatCard extends React.Component {
  render() {
    const { label, value } = this.props;
    return (
      <div className="stat-card">
        <h3>{label}</h3>
        <p className="stat-value">{value}</p>
      </div>
    );
  }
}

export default StatCard;
