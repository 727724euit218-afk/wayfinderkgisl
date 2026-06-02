const express = require('express');
const { pool } = require('../db');
const router = express.Router();

// Get all maps
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM maps');
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching maps:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all indoor maps for a specific building
router.get('/building/:buildingId', async (req, res) => {
  try {
    const buildingId = req.params.buildingId;
    const result = await pool.query(
      'SELECT * FROM maps WHERE building_id = $1 ORDER BY floor_number ASC',
      [buildingId]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching building indoor maps:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get map graph (nodes and edges)
router.get('/:id/graph', async (req, res) => {
  try {
    const mapId = req.params.id;
    
    // Check if map exists
    const mapResult = await pool.query('SELECT * FROM maps WHERE id = $1', [mapId]);
    if (mapResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Map not found' });
    }
    
    const map = mapResult.rows[0];

    // Fetch nodes (landmarks and junctions)
    const nodesResult = await pool.query(`
      SELECT node_id, node_type, name, category, description, x_coordinate, y_coordinate 
      FROM map_nodes 
      WHERE map_id = $1
    `, [mapId]);

    // Fetch edges
    const edgesResult = await pool.query(`
      SELECT from_node, to_node, distance 
      FROM map_edges 
      WHERE map_id = $1
    `, [mapId]);
    
    // Format response to match the frontend expectations
    const landmarks = [];
    const junctions = [];
    const junctionEdges = [];
    const landmarkAccess = [];
    
    nodesResult.rows.forEach(node => {
      if (node.node_type === 'landmark') {
        landmarks.push({
          id: !isNaN(node.node_id) ? Number(node.node_id) : node.node_id,
          name: node.name,
          position: [node.x_coordinate, node.y_coordinate],
          category: node.category,
          description: node.description
        });
      } else {
        junctions.push({
          id: node.node_id,
          position: [node.x_coordinate, node.y_coordinate]
        });
      }
    });

    edgesResult.rows.forEach(edge => {
      const fromIsNumber = !isNaN(edge.from_node);
      const toIsNumber = !isNaN(edge.to_node);
      
      // If either from or to is a number (meaning it's a landmark ID), it's landmarkAccess
      if (fromIsNumber) {
        landmarkAccess.push({
          landmark: Number(edge.from_node),
          junction: edge.to_node,
          distance: edge.distance
        });
      } else if (toIsNumber) {
        landmarkAccess.push({
          landmark: Number(edge.to_node),
          junction: edge.from_node,
          distance: edge.distance
        });
      } else {
        junctionEdges.push({
          from: edge.from_node,
          to: edge.to_node,
          distance: edge.distance
        });
      }
    });

    res.json({
      success: true,
      data: {
        map,
        graph: {
          landmarks,
          junctions,
          junctionEdges,
          landmarkAccess
        }
      }
    });
  } catch (error) {
    console.error('Error fetching map graph:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
